import { useEffect, useRef, useState } from 'react';
import { DEMO_BOOKLETS, KNOWN_PRODUCT_NAMES } from '../../integration/engine';
import { DateField, parseSwissDate } from '../../components/DateField';
import type { BookletEntry, Lang } from '../../integration/types';
import { extractionRecord } from '../../integration/v1';
import { fill, UI_TEXT } from '../../i18n/ui';
import { nextBookletId, type BookletState, type Photo, type ReviewEntry, type Settings } from '../../state';
import { fromPhoto, fromReader, isDuplicate, needsReview, newPharmacistEntry } from './review';
import { readBookletText } from './extract';
import { isSpread, readBookletPhoto, warmUpOcr } from './ocr';
import { Icon } from '../../components/Icon';
import { aiRows, compareReadings, readingsMatch, secondRead, secondReaderAvailable, type AiEntry, type SecondCheck } from './secondReader';
import { Timeline } from './Timeline';
import { handoff as timelineHandoff, rowId } from './timelineHandoff';
import { TL_TEXT } from './timelineText';
import type { TimelineHandoff } from '../../../../integration/booklet-timeline.mjs';

let nextPhotoId = 1;
/** Size and layout of a photo (a landscape photo is a two-page spread), measured in memory. */
/** Device reader as back-up when only the cross-check reads a booklet: starts if no answer came within this time. */
const AI_ONLY_BACKUP_MS = 15_000;
/** If the cross-check answers first, the device reading is waited for only this much longer (to compare both). */
const DEVICE_GRACE_MS = 2_000;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

async function measure(file: Blob): Promise<{ width: number; height: number }> {
  try { const b = await createImageBitmap(file); const s = { width: b.width, height: b.height }; b.close(); return s; } catch { return { width: 1000, height: 1400 }; }
}
const PAGES = ['dtp', 'influenza', 'tbe', 'mmr', 'other'] as const;
const VERIFIED = ['stamp', 'signature', 'none', 'patient_report', 'copied'] as const;
/** A booklet date typed as numbers: DD.MM.YYYY, or the year alone (YYYY). Returns the stored form (ISO or year). */
const entryDate = (text: string): string | null => (/^\d{4}$/.test(text.trim()) ? text.trim() : parseSwissDate(text));

/**
 * Booklet review. This tab only TRANSCRIBES and lets the pharmacist confirm, correct or reject each line.
 * It shows no vaccination status: assessments come only from the shared v1 adapter (counter tab).
 */
export function Booklet({ lang, booklet, settings, onChange, onUpdate, onCanton, onReviewer, onUseInCounter }: {
  lang: Lang; booklet: BookletState; settings: Settings;
  onChange: (b: BookletState) => void; onUpdate: (f: (b: BookletState) => BookletState) => void; onCanton: (c: string) => void; onReviewer: (r: string) => void; onUseInCounter: (entries: ReviewEntry[]) => void;
}) {
  const u = UI_TEXT[lang];
  const [ocr, setOcr] = useState<{ state: 'idle' | 'reading' | 'done' | 'failed'; progress: number; found: number }>({ state: 'idle', progress: 0, found: 0 });
  const [aiAvailable, setAiAvailable] = useState(false);
  // why the cross-check of the last photo did not come through (shown so the rows are checked with that in mind)
  const [aiFailed, setAiFailed] = useState<string | null>(null);
  useEffect(() => { warmUpOcr(); }, []); // the photo reader is ready before the first photo is taken
  useEffect(() => { let live = true; void secondReaderAvailable().then(ok => { if (live) setAiAvailable(ok); }); return () => { live = false; }; }, []);
  // on whenever the laptop server has it switched on (CLAUDE_VERIFY=on); no extra control at the counter
  const useAi = aiAvailable;
  const current = useRef(booklet);
  current.current = booklet;
  const t = TL_TEXT[lang];
  const pending = booklet.entries.filter(needsReview);
  const withImages = booklet.photos.length > 0;
  const accepted = booklet.entries.filter(e => e.review === 'confirmed');
  const duplicates = accepted.filter(e => isDuplicate(e, accepted));
  // nothing documented: no line read at all from the photos, or every line marked "does not count"
  const noneFound = (withImages && booklet.entries.length === 0 && ocr.state === 'done') || (booklet.entries.length > 0 && booklet.entries.every(e => e.review === 'rejected'));
  const ready = pending.length === 0 && accepted.length > 0 && duplicates.length === 0;
  // initials are optional: an action without them is recorded with the time only (memory only, nothing is saved)
  const reviewer = settings.reviewer.trim();
  const stamp = () => new Date().toISOString();
  const [blocked, setBlocked] = useState<{ result: TimelineHandoff; refused: Record<number, string> } | null>(null);
  /** Hand over: with photos, the timeline contract decides (only confirmed/corrected, traceable entries; any open row blocks). */
  const handOver = () => {
    if (withImages) {
      const out = timelineHandoff(booklet, `consultation-booklet-${booklet.id}`, settings.date);
      if (!out.result.ready_for_assessment) { setBlocked(out); return; }
      setBlocked(null);
      onChange({ ...booklet, handoff: out.result });
    } else {
      onChange({ ...booklet, handoff: null });
    }
    onUseInCounter(booklet.entries);
  };
  const used = booklet.handoff ? new Set(booklet.handoff.history.map(h => rowId(h.id))) : null;

  const loadSource = (source: string) => {
    gen.current++;
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    setOcr({ state: 'idle', progress: 0, found: 0 });
    booklet.photos.forEach(p => URL.revokeObjectURL(p.url));
    setBlocked(null);
    if (source === 'empty') { onChange({ id: nextBookletId(), source, label: '', birthDate: '', entries: [], photoUrl: null, photo: null, photos: [], handoff: null }); return; }
    const d = DEMO_BOOKLETS[source];
    onCanton(d.canton);
    onChange({ id: nextBookletId(), source, label: `${source} · ${d.patient}`, birthDate: d.birthDate, entries: fromReader(d.entries), photoUrl: null, photo: null, photos: [], handoff: null });
  };
  // set for a booklet once the cross-check has read a page differently: its later pages are read by the cross-check alone
  const aiOnly = useRef<number | null>(null);
  // pages are read in parallel: the next page can be photographed while the previous one is still being read.
  // gen changes when the photo is removed or another booklet is loaded: readings started before are then discarded.
  const gen = useRef(0);
  const busy = useRef(0);
  const begin = () => { if (busy.current++ === 0) setOcr({ state: 'reading', progress: 0, found: 0 }); else setOcr(o => ({ ...o, state: 'reading' })); };
  const end = (found: number | 'failed' | 'cancelled') => {
    busy.current = Math.max(0, busy.current - 1);
    const still = busy.current > 0;
    setOcr(o => found === 'failed' ? { state: still ? 'reading' : 'failed', progress: 0, found: o.found }
      : found === 'cancelled' ? { state: still ? 'reading' : 'idle', progress: 0, found: o.found }
      : { state: still ? 'reading' : 'done', progress: still ? o.progress : 1, found: o.found + found });
  };
  const readPhoto = async (photo: Blob | null = booklet.photo, id: number = booklet.id, shot: Photo | undefined = booklet.photos.at(-1)) => {
    if (!photo) return;
    const photoId = shot?.id ?? null, spread = shot?.spread ?? false;
    begin();
    setAiFailed(null);
    const mine = gen.current;
    // the result is applied to the CURRENT booklet, and only if it is still the same booklet and the photo was not
    // removed meanwhile: a reading that finishes after "New person", another booklet or "remove photo" is discarded
    const same = (b: BookletState) => b.id === id && gen.current === mine;
    const ai = useAi ? secondRead(photo).then(r => ({ r }), (e: Error) => ({ e })) : null;
    /** Claude's reading of this photo as pending rows (birth date only fills an EMPTY field). */
    const useAiReading = (r: { birthDate: string | null; entries: AiEntry[] }, replace: ReviewEntry[], agreed: Record<number, SecondCheck> = {}) => {
      const rows = fromPhoto(aiRows(r.entries, +settings.date.slice(0, 4), spread), photoId, 'claude');
      // a line both readers read the same way keeps its "same in cross-check" mark
      const matched = new Map(Object.values(agreed).flatMap(c => c.status === 'agree' ? [[c.ai, c] as const] : []));
      rows.forEach((row, i) => { const c = matched.get(r.entries[i]); if (c) row.second = c; });
      const drop = new Set(replace.map(e => e.id));
      // rows the pharmacist already confirmed, corrected or rejected are never replaced
      onUpdate(b => same(b) ? { ...b, handoff: null, birthDate: b.birthDate || r.birthDate || '', entries: [...b.entries.filter(e => !drop.has(e.id) || e.actions.length > 0 || e.corrections.length > 0), ...rows] } : b);
      return rows.length - replace.length;
    };
    try {
      const onProgress = (p: number) => setOcr(o => ({ ...o, progress: p }));
      /** The device reading of this photo as pending rows. */
      const useDeviceReading = (lines: Awaited<ReturnType<typeof readBookletPhoto>>) => {
        const reading = readBookletText(lines, +settings.date.slice(0, 4), current.current.birthDate || null);
        const found = fromPhoto(reading.entries, photoId, 'device');
        onUpdate(b => same(b) ? { ...b, handoff: null, birthDate: b.birthDate || reading.birthDate || '', entries: [...b.entries, ...found] } : b);
        return found;
      };
      if (ai && aiOnly.current === id) {
        // later pages of a booklet the device misread: the cross-check reads them. The device reader starts as a
        // back-up after a short wait (not only after the 60 s limit), so a slow or failed cross-check costs little time.
        let backup: Promise<Awaited<ReturnType<typeof readBookletPhoto>>> | null = null;
        const startBackup = () => (backup ??= readBookletPhoto(photo, onProgress));
        const out = await Promise.race([ai, wait(AI_ONLY_BACKUP_MS).then(() => { startBackup(); return ai; })]);
        if (!same(current.current)) return end('cancelled');
        if (!('e' in out)) return end(useAiReading(out.r, []));
        setAiFailed(out.e.message);
        const lines = await startBackup();
        if (!same(current.current)) return end('cancelled');
        return end(useDeviceReading(lines).length);
      }
      const device = readBookletPhoto(photo, onProgress);
      // whichever reader is done first is shown: if the cross-check has answered and the device still has not
      // finished a moment later, the cross-check's rows are used and the device reading is not waited for
      const first = ai
        ? await Promise.race([
          device.then(lines => ({ lines })),
          ai.then(out => ('e' in out ? new Promise<never>(() => {}) : wait(DEVICE_GRACE_MS).then(() => ({ out })))),
        ])
        : { lines: await device };
      if (!same(current.current)) return end('cancelled');
      if ('out' in first) { void device.catch(() => {}); return end(useAiReading(first.out.r, [])); }
      const found = useDeviceReading(first.lines);
      let n = found.length;
      if (ai && aiOnly.current !== id) {
        const out = await ai;
        // a failed or late cross-check changes nothing: the device rows are there to check
        if (same(current.current) && 'e' in out) setAiFailed(out.e.message);
        if (same(current.current) && !('e' in out)) {
          const result = compareReadings(found, out.r.entries);
          if (readingsMatch(result)) {
            onUpdate(b => same(b) ? { ...b, entries: b.entries.map(e => result.checks[e.id] ? { ...e, second: result.checks[e.id] } : e) } : b);
          } else {
            // the device read this page differently: use the cross-check's reading, and only it for the next pages
            aiOnly.current = id;
            n += useAiReading(out.r, found, result.checks);
          }
        }
      }
      end(n);
    } catch {
      end('failed');
    }
  };
  /** A photo from the camera (or a file). The camera path starts reading at once: one tap per booklet page. */
  const setPhoto = async (file: File | null, read: boolean) => {
    const id = booklet.id;
    if (!file) { gen.current++; onUpdate(b => b.id !== id ? b : { ...b, photoUrl: null, photo: null }); return; }
    // every photo stays in memory for this consultation: each row points back to its page (revoked on reset)
    const size = await measure(file);
    const shot: Photo = { id: nextPhotoId++, url: URL.createObjectURL(file), ...size, spread: isSpread(size.width, size.height) };
    onUpdate(b => b.id !== id ? b : { ...b, photoUrl: shot.url, photo: file, photos: [...b.photos, shot] });
    if (busy.current === 0) setOcr({ state: 'idle', progress: 0, found: 0 });
    if (read) void readPhoto(file, id, shot);
  };
  const fromCamera = booklet.entries.some(e => e.origin === 'photo');
  // any change ends the last handoff: the counter reads the booklet live, the handoff record is rebuilt on the next one
  const updateEntry = (id: number, f: (e: ReviewEntry) => ReviewEntry) => { setBlocked(null); onUpdate(b => ({ ...b, handoff: null, entries: b.entries.map(e => e.id === id ? f(e) : e) })); };
  const removeEntry = (id: number) => { setBlocked(null); onUpdate(b => ({ ...b, handoff: null, entries: b.entries.filter(e => e.id !== id) })); };

  return <section aria-labelledby="booklet-title" className="pane">
    <h2 id="booklet-title" className="sr-only">{u.tabBooklet}</h2>
    <div className="scan">
      <label className={`scan-btn${ocr.state === 'reading' ? ' busy' : ''}`}>
        <Icon name="camera" size={30} />
        <span className="scan-text"><strong>{fromCamera ? u.scanAnother : u.scanBooklet}</strong><small>{u.scanHint}</small></span>
        <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={e => {
          void setPhoto(e.target.files?.[0] ?? null, true);
          e.target.value = '';
        }} />
      </label>
    </div>
    <div className="input-row">
      <label className="ctl"><span>{u.bookletStart}</span>
        <select value={booklet.source} onChange={e => loadSource(e.target.value)}>
          <option value="empty">{u.emptyBooklet}</option>
          {Object.entries(DEMO_BOOKLETS).map(([k, b]) => <option key={k} value={k}>{u.demoBooklet}: {k} · {b.patient} · {b.canton}</option>)}
        </select>
      </label>
      <label className="ctl"><span>{u.birthDate}</span>
        <DateField value={booklet.birthDate} label={u.birthDate} placeholder={u.datePlaceholder} onChange={d => onChange({ ...booklet, birthDate: d })} />
      </label>
      <label className="ctl"><span>{t.initialsOptional}</span>
        <input aria-label={u.reviewer} value={settings.reviewer} maxLength={12} placeholder={u.reviewerPlaceholder} autoComplete="off" onChange={e => onReviewer(e.target.value)} />
      </label>
      <label className="ctl file"><span>{u.photo}</span>
        <input type="file" accept="image/*" onChange={e => {
          void setPhoto(e.target.files?.[0] ?? null, false);
          e.target.value = '';
        }} />
      </label>
    </div>
    <p className="hint">{aiAvailable ? u.photoHintAi : u.photoHint}</p>
    {booklet.photoUrl && <figure className="photo">
      <img src={booklet.photoUrl} alt={u.photo} />
      <div className="photo-actions">
        <button type="button" className="primary" disabled={ocr.state === 'reading'} onClick={() => readPhoto()}>{u.readPhoto}</button>
        <button type="button" className="link" onClick={() => {
          // the preview goes; the photo itself stays in memory only while timeline rows still point to it
          gen.current++;
          const shown = booklet.photos.find(p => p.url === booklet.photoUrl);
          const keep = !!shown && booklet.entries.some(e => e.photoId === shown.id || e.original.photoId === shown.id);
          if (shown && !keep) URL.revokeObjectURL(shown.url);
          onChange({ ...booklet, photoUrl: null, photo: null, photos: keep || !shown ? booklet.photos : booklet.photos.filter(p => p !== shown) });
          setOcr({ state: 'idle', progress: 0, found: 0 });
        }}>{u.photoRemove}</button>
      </div>
      {ocr.state === 'reading' && <p role="status"><progress max={1} value={ocr.progress || undefined} aria-label={u.readingPhoto} /> {u.readingPhoto}{ocr.progress > 0 && ` ${Math.round(ocr.progress * 100)} %`}</p>}
      {ocr.state === 'done' && <p role="status" className="gate ok">{fill(u.photoRead, { n: ocr.found })}</p>}
      {ocr.state === 'failed' && <p role="alert" className="gate">{u.photoFailed}</p>}
      {aiFailed && ocr.state !== 'reading' && <p role="status" className="gate" data-testid="cross-check-failed">{fill(u.crossCheckFailed, { code: aiFailed })}</p>}
    </figure>}

    <h3>{t.title}</h3>
    {booklet.entries.length > 0 && <p className="hint">{t.intro}</p>}
    {booklet.entries.length > 0 && !withImages && <p className="gate" role="status" data-testid="no-images">{t.noImages}</p>}
    {noneFound && <div className="gate" role="status" data-testid="none-found"><strong>{t.noneFound}</strong><br />{t.absence}</div>}
    {booklet.entries.length > 0 && <Timeline lang={lang} entries={booklet.entries} photos={booklet.photos} reviewer={reviewer} used={used}
      onUpdate={updateEntry} onRemove={removeEntry} />}
    <AddEntry lang={lang} onAdd={e => { setBlocked(null); onUpdate(b => ({ ...b, handoff: null, entries: [...b.entries, newPharmacistEntry(e)] })); }} />

    {booklet.entries.length > 0 && (pending.length
      ? <p className="gate" role="status">{fill(u.reviewGate, { n: pending.length })}</p>
      : duplicates.length ? <p className="gate" role="status">{t.handoffBlocked} ({t.exclusion.DUPLICATE_EVENT})</p>
      : accepted.length ? <p className="gate ok" role="status">{u.reviewDone}</p> : null)}
    {booklet.entries.length > 0 && !booklet.birthDate && <p className="hint" role="status">{u.needBirthDate}</p>}
    {ready && <div className="assess-head">
      <p>{fill(u.reviewSummary, { confirmed: accepted.length, rejected: booklet.entries.filter(e => e.review === 'rejected').length })}</p>
      <button type="button" className="primary" onClick={handOver}>{u.useInCounter}</button>
    </div>}
    {blocked && <div className="gate" role="alert" data-testid="handoff-blocked"><strong>{t.handoffBlocked}</strong>
      <ul>{blocked.result.exclusions.filter(x => x.review_state !== 'rejected').map(x => <li key={x.entry_id}>
        {booklet.entries.find(e => e.id === rowId(x.entry_id))?.product || x.entry_id}: {x.reasons.map(r => t.exclusion[r] ?? r).join(', ')}</li>)}
        {Object.entries(blocked.refused).map(([id, why]) => <li key={id}>{t.refused}: {booklet.entries.find(e => e.id === +id)?.product || id} ({why})</li>)}</ul></div>}
    {booklet.handoff && <p className="gate ok" role="status" data-testid="handoff-done">{fill(t.handoffDone, { n: booklet.handoff.history.length, x: booklet.handoff.exclusions.length })}</p>}
    {booklet.entries.length > 0 && <ExtractionRecord entries={booklet.entries} lang={lang} />}
  </section>;
}

/** The v1 extraction record (contract view): every candidate stays unconfirmed in it; confirmation is a separate step. */
function ExtractionRecord({ entries, lang }: { entries: ReviewEntry[]; lang: Lang }) {
  const u = UI_TEXT[lang];
  const rec = extractionRecord('booklet-review', entries);
  return <details className="calc"><summary>{u.extractionRecord}</summary>
    <p>{fill(u.extractionRecordText, { n: rec.entries.length, status: rec.status })}</p>
  </details>;
}

function AddEntry({ lang, onAdd }: { lang: Lang; onAdd: (e: BookletEntry) => void }) {
  const u = UI_TEXT[lang];
  const [date, setDate] = useState('');
  const [product, setProduct] = useState('');
  const [page, setPage] = useState<string>('other');
  const [verified, setVerified] = useState<BookletEntry['verified']>('stamp');
  const valid = !!entryDate(date) && product.trim().length > 0;
  return <form className="add-entry" onSubmit={ev => {
    ev.preventDefault();
    if (!valid) return;
    onAdd({ date: entryDate(date)!, product: product.trim(), raw: product.trim(), page, verified });
    setDate(''); setProduct('');
  }}>
    <datalist id="known-products">{KNOWN_PRODUCT_NAMES.map(n => <option key={n} value={n} />)}</datalist>
    <strong>{u.addEntry}</strong>
    <label><span>{u.entryDate}</span><input className="datefield" inputMode="numeric" value={date} placeholder={`${u.datePlaceholder} / ${u.datePlaceholder.slice(-4)}`} onChange={e => setDate(e.target.value)} /></label>
    <label><span>{u.entryProduct}</span><input list="known-products" value={product} onChange={e => setProduct(e.target.value)} /></label>
    <label><span>{u.entryPage}</span><select value={page} onChange={e => setPage(e.target.value)}>{PAGES.map(p => <option key={p} value={p}>{u.pageOpt[p]}</option>)}</select></label>
    <label><span>{u.entryVerified}</span><select value={verified} onChange={e => setVerified(e.target.value as BookletEntry['verified'])}>{VERIFIED.map(v => <option key={v} value={v}>{u.verifiedOpt[v]}</option>)}</select></label>
    <button type="submit" disabled={!valid}>{u.add}</button>
  </form>;
}
