import { useEffect, useRef, useState } from 'react';
import { DEMO_BOOKLETS, KNOWN_PRODUCT_NAMES, swissDate } from '../../integration/engine';
import { DateField, parseSwissDate, toSwiss } from '../../components/DateField';
import type { BookletEntry, Lang } from '../../integration/types';
import { extractionRecord } from '../../integration/v1';
import { fill, UI_TEXT } from '../../i18n/ui';
import { nextBookletId, type BookletState, type ReviewEntry, type Settings } from '../../state';
import { corrected, flagsFor, fromPhoto, fromReader, needsReview, newPharmacistEntry, recognised, type Flag } from './review';
import { readBookletText } from './extract';
import { readBookletPhoto, warmUpOcr } from './ocr';
import { Icon } from '../../components/Icon';
import { aiRows, compareReadings, readingsMatch, secondRead, secondReaderAvailable, type AiEntry, type SecondCheck } from './secondReader';

const FLAG_TEXT: Record<Flag, 'flagConfirmed' | 'flagRejected' | 'flagCorrected' | 'flagUncertain' | 'flagUnreadable' | 'flagYearOnly' | 'flagNoDate' | 'flagDuplicate' | 'flagUnverified' | 'flagUnrecognised' | 'flagPharmacist' | 'flagPhoto' | 'flagTravel'> = {
  confirmed: 'flagConfirmed', rejected: 'flagRejected', corrected: 'flagCorrected', uncertain: 'flagUncertain', unreadable: 'flagUnreadable', yearOnly: 'flagYearOnly', noDate: 'flagNoDate', duplicate: 'flagDuplicate',
  unverified: 'flagUnverified', unrecognised: 'flagUnrecognised', pharmacist: 'flagPharmacist', photo: 'flagPhoto', travel: 'flagTravel',
};
const PAGES = ['dtp', 'influenza', 'tbe', 'mmr', 'other'] as const;
const VERIFIED = ['stamp', 'signature', 'none', 'patient_report', 'copied'] as const;
/** A booklet date typed as numbers: DD.MM.YYYY, or the year alone (YYYY). Returns the stored form (ISO or year). */
const entryDate = (text: string): string | null => (/^\d{4}$/.test(text.trim()) ? text.trim() : parseSwissDate(text));
const shownDate = (stored: string) => (/^\d{4}$/.test(stored) ? stored : toSwiss(stored));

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
  const pending = booklet.entries.filter(needsReview);
  const ready = pending.length === 0 && booklet.entries.length > 0;
  const reviewer = settings.reviewer.trim();
  // Confirm / Correct / Does not count are recorded with initials: a tap without them asks for them instead of doing nothing
  const reviewerInput = useRef<HTMLInputElement>(null);
  const [askInitials, setAskInitials] = useState(false);
  const needReviewer = () => { setAskInitials(true); reviewerInput.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); reviewerInput.current?.focus(); };
  const stamp = () => new Date().toISOString();

  const loadSource = (source: string) => {
    gen.current++;
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    setOcr({ state: 'idle', progress: 0, found: 0 });
    if (source === 'empty') { onChange({ id: nextBookletId(), source, label: '', birthDate: '', entries: [], photoUrl: null, photo: null }); return; }
    const d = DEMO_BOOKLETS[source];
    onCanton(d.canton);
    onChange({ id: nextBookletId(), source, label: `${source} · ${d.patient}`, birthDate: d.birthDate, entries: fromReader(d.entries), photoUrl: null, photo: null });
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
  const readPhoto = async (photo: Blob | null = booklet.photo, id: number = booklet.id) => {
    if (!photo) return;
    begin();
    setAiFailed(null);
    const mine = gen.current;
    // the result is applied to the CURRENT booklet, and only if it is still the same booklet and the photo was not
    // removed meanwhile: a reading that finishes after "New person", another booklet or "remove photo" is discarded
    const same = (b: BookletState) => b.id === id && gen.current === mine;
    const ai = useAi ? secondRead(photo).then(r => ({ r }), (e: Error) => ({ e })) : null;
    /** Claude's reading of this photo as pending rows (birth date only fills an EMPTY field). */
    const useAiReading = (r: { birthDate: string | null; entries: AiEntry[] }, replace: ReviewEntry[], agreed: Record<number, SecondCheck> = {}) => {
      const rows = fromPhoto(aiRows(r.entries, +settings.date.slice(0, 4)));
      // a line both readers read the same way keeps its "same in cross-check" mark
      const matched = new Map(Object.values(agreed).flatMap(c => c.status === 'agree' ? [[c.ai, c] as const] : []));
      rows.forEach((row, i) => { const c = matched.get(r.entries[i]); if (c) row.second = c; });
      const drop = new Set(replace.map(e => e.id));
      // rows the pharmacist already confirmed, corrected or rejected are never replaced
      onUpdate(b => same(b) ? { ...b, birthDate: b.birthDate || r.birthDate || '', entries: [...b.entries.filter(e => !drop.has(e.id) || e.review !== 'pending' || e.corrections.length > 0), ...rows] } : b);
      return rows.length - replace.length;
    };
    try {
      if (ai && aiOnly.current === id) {
        const out = await ai;
        if (!same(current.current)) return end('cancelled');
        if (!('e' in out)) return end(useAiReading(out.r, []));
        setAiFailed(out.e.message);
        // cross-check not reachable (offline, limit): read on the device as before
      }
      const lines = await readBookletPhoto(photo, p => setOcr(o => ({ ...o, progress: p })));
      if (!same(current.current)) return end('cancelled');
      const reading = readBookletText(lines, +settings.date.slice(0, 4), current.current.birthDate || null);
      const found = fromPhoto(reading.entries);
      onUpdate(b => same(b) ? { ...b, birthDate: b.birthDate || reading.birthDate || '', entries: [...b.entries, ...found] } : b);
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
  const setPhoto = (file: File | null, read: boolean) => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    const id = booklet.id;
    onUpdate(b => b.id !== id ? b : { ...b, photoUrl: file ? URL.createObjectURL(file) : null, photo: file ?? null });
    if (!file) gen.current++;
    if (busy.current === 0) setOcr({ state: 'idle', progress: 0, found: 0 });
    if (file && read) void readPhoto(file, id);
  };
  const fromCamera = booklet.entries.some(e => e.origin === 'photo');
  const updateEntry = (id: number, patch: Partial<ReviewEntry> | ((e: ReviewEntry) => ReviewEntry)) =>
    onChange({ ...booklet, entries: booklet.entries.map(e => e.id === id ? (typeof patch === 'function' ? patch(e) : { ...e, ...patch }) : e) });
  const removeEntry = (id: number) => onChange({ ...booklet, entries: booklet.entries.filter(e => e.id !== id) });

  return <section aria-labelledby="booklet-title" className="pane">
    <h2 id="booklet-title" className="sr-only">{u.tabBooklet}</h2>
    <div className="scan">
      <label className={`scan-btn${ocr.state === 'reading' ? ' busy' : ''}`}>
        <Icon name="camera" size={30} />
        <span className="scan-text"><strong>{fromCamera ? u.scanAnother : u.scanBooklet}</strong><small>{u.scanHint}</small></span>
        <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={e => {
          setPhoto(e.target.files?.[0] ?? null, true);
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
      <label className={`ctl${askInitials && !reviewer ? ' ask' : ''}`}><span>{u.reviewer}</span>
        <input ref={reviewerInput} value={settings.reviewer} maxLength={12} placeholder={u.reviewerPlaceholder} autoComplete="off" onChange={e => onReviewer(e.target.value)} />
      </label>
      <label className="ctl file"><span>{u.photo}</span>
        <input type="file" accept="image/*" onChange={e => {
          setPhoto(e.target.files?.[0] ?? null, false);
          e.target.value = '';
        }} />
      </label>
    </div>
    <p className="hint">{aiAvailable ? u.photoHintAi : u.photoHint}</p>
    {booklet.photoUrl && <figure className="photo">
      <img src={booklet.photoUrl} alt={u.photo} />
      <div className="photo-actions">
        <button type="button" className="primary" disabled={ocr.state === 'reading'} onClick={() => readPhoto()}>{u.readPhoto}</button>
        <button type="button" className="link" onClick={() => { gen.current++; URL.revokeObjectURL(booklet.photoUrl!); onChange({ ...booklet, photoUrl: null, photo: null }); setOcr({ state: 'idle', progress: 0, found: 0 }); }}>{u.photoRemove}</button>
      </div>
      {ocr.state === 'reading' && <p role="status"><progress max={1} value={ocr.progress || undefined} aria-label={u.readingPhoto} /> {u.readingPhoto}{ocr.progress > 0 && ` ${Math.round(ocr.progress * 100)} %`}</p>}
      {ocr.state === 'done' && <p role="status" className="gate ok">{fill(u.photoRead, { n: ocr.found })}</p>}
      {ocr.state === 'failed' && <p role="alert" className="gate">{u.photoFailed}</p>}
      {aiFailed && ocr.state !== 'reading' && <p role="status" className="gate" data-testid="cross-check-failed">{fill(u.crossCheckFailed, { code: aiFailed })}</p>}
    </figure>}

    <h3>{u.entries}</h3>
    {!reviewer && booklet.entries.length > 0 && <p className={`gate${askInitials ? ' ask' : ''}`} role="status">{u.reviewerNeeded}</p>}
    {booklet.entries.length > 0 && <div className="table-wrap"><table className="entries">
      <thead><tr><th>{u.entryDate}</th><th>{u.entryProduct}</th><th>{u.entryRaw}</th><th>{u.entryVerified}</th><th>{u.entryState}</th><th>{u.entryActions}</th></tr></thead>
      <tbody>{booklet.entries.map(e => <EntryRow key={e.id} e={e} all={booklet.entries} lang={lang} reviewer={reviewer} onNeedReviewer={needReviewer}
        onConfirm={() => updateEntry(e.id, { review: 'confirmed', legible: true, reviewedBy: reviewer, reviewedAt: stamp() })}
        onReject={legible => updateEntry(e.id, { review: 'rejected', reviewedBy: reviewer, reviewedAt: stamp(), ...(legible === false ? { legible: false } : {}) })}
        onCorrect={after => updateEntry(e.id, x => corrected(x, after, reviewer, stamp()))}
        onRemove={() => removeEntry(e.id)} />)}</tbody>
    </table></div>}
    <AddEntry lang={lang} reviewer={!!reviewer} onNeedReviewer={needReviewer} onAdd={e => onChange({ ...booklet, entries: [...booklet.entries, newPharmacistEntry(e, reviewer, stamp())] })} />

    {booklet.entries.length > 0 && (pending.length
      ? <p className="gate" role="status">{fill(u.reviewGate, { n: pending.length })}</p>
      : <p className="gate ok" role="status">{u.reviewDone}</p>)}
    {booklet.entries.length > 0 && !booklet.birthDate && <p className="hint" role="status">{u.needBirthDate}</p>}
    {ready && <div className="assess-head">
      <p>{fill(u.reviewSummary, { confirmed: booklet.entries.filter(e => e.review === 'confirmed').length, rejected: booklet.entries.filter(e => e.review === 'rejected').length })}</p>
      <button type="button" className="primary" onClick={() => onUseInCounter(booklet.entries)}>{u.useInCounter}</button>
    </div>}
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

function EntryRow({ e, all, lang, reviewer, onNeedReviewer, onConfirm, onReject, onCorrect, onRemove }: {
  e: ReviewEntry; all: ReviewEntry[]; lang: Lang; reviewer: string; onNeedReviewer: () => void;
  onConfirm: () => void; onReject: (legible?: false) => void; onCorrect: (after: Pick<BookletEntry, 'date' | 'product' | 'verified'>) => void; onRemove: () => void;
}) {
  const u = UI_TEXT[lang];
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(shownDate(e.date));
  const [product, setProduct] = useState(e.product);
  const [verified, setVerified] = useState<BookletEntry['verified'] | ''>(e.verified ?? '');
  const flags = flagsFor(e, all);
  const hit = recognised(e);
  const pending = needsReview(e);
  const validEdit = !!entryDate(date) && product.trim().length > 0;
  const can = !!reviewer;
  const signed = (f: () => void) => () => (can ? f() : onNeedReviewer());
  return <tr className={pending ? 'needs-review' : e.review === 'rejected' ? 'unreadable' : ''} data-review={e.review}>
    <td>{editing ? <input aria-label={u.entryDate} className="datefield" inputMode="numeric" value={date} placeholder={u.datePlaceholder} onChange={x => setDate(x.target.value)} /> : (swissDate(e.date) || '—')}</td>
    <td>{editing
      ? <input aria-label={u.entryProduct} list="known-products" value={product} onChange={x => setProduct(x.target.value)} />
      : <>{e.legible === false ? '—' : e.product || '—'}{hit && <div className="sub">{u.recognisedAs} {hit.product.antigens.join(' + ')}</div>}</>}</td>
    <td className="raw">{e.raw}<Trace e={e} lang={lang} /></td>
    <td>{editing
      ? <select aria-label={u.entryVerified} value={verified} onChange={x => setVerified(x.target.value as BookletEntry['verified'] | '')}>
          <option value="">{u.unknown}</option>{VERIFIED.map(v => <option key={v} value={v}>{u.verifiedOpt[v]}</option>)}</select>
      : e.verified ? u.verifiedOpt[e.verified] : '—'}</td>
    <td><span className="flags">{flags.map(f => <span key={f} className={`flag flag-${f}`}>{u[FLAG_TEXT[f]]}</span>)}</span>
      {pending && e.second && <SecondBadge c={e.second} lang={lang} />}</td>
    <td className="actions">
      {editing ? <>
        <button type="button" disabled={!validEdit} onClick={signed(() => { onCorrect({ date: entryDate(date)!, product: product.trim(), verified: verified || undefined }); setEditing(false); })}>{u.save}</button>
        <button type="button" onClick={() => { setDate(e.date); setProduct(e.product); setVerified(e.verified ?? ''); setEditing(false); }}>{u.cancel}</button>
      </> : <>
        {pending && e.legible !== false && <button type="button" className="act-main" onClick={signed(onConfirm)}>{u.confirm}</button>}
        <button type="button" onClick={signed(() => setEditing(true))}>{u.correct}</button>
        {e.review !== 'rejected' && <button type="button" className="act-quiet" onClick={signed(() => onReject())}>{u.doesNotCount}</button>}
        {e.review !== 'rejected' && e.legible !== false && <button type="button" className="act-quiet" onClick={signed(() => onReject(false))}>{u.cantRead}</button>}
        {e.origin !== 'reader' && <button type="button" className="act-quiet" onClick={onRemove}>{u.delete}</button>}
      </>}
    </td>
  </tr>;
}

/** The second reader's opinion on one row: a hint, the row stays pending. */
function SecondBadge({ c, lang }: { c: SecondCheck; lang: Lang }) {
  const u = UI_TEXT[lang];
  if (c.status === 'agree') return <span className="second agree" data-second="agree"><Icon name="check" size={16} />{u.secondAgree}</span>;
  if (c.status === 'differs') return <span className="second differs" data-second="differs">{u.secondDiffers}: {swissDate(c.ai.date) || c.ai.date || '—'} · {c.ai.product || '—'}</span>;
  return <span className="second missing" data-second="missing">{u.secondMissing}</span>;
}


/** Where the line came from and what happened to it: original reading, photo position, corrections, review. */
function Trace({ e, lang }: { e: ReviewEntry; lang: Lang }) {
  const u = UI_TEXT[lang];
  const o = e.original;
  return <details className="trace"><summary>{u.traceTitle}</summary>
    <ul>
      <li>{u.traceOriginal}: {o.date || '—'} · {o.product || '—'}{o.raw ? ` · «${o.raw}»` : ''}</li>
      {e.photoPage != null && <li>{fill(u.tracePhoto, { page: e.photoPage + 1, pos: Math.round((e.photoY ?? 0) * 100) })}</li>}
      {e.corrections.map((c, i) => <li key={i}>{fill(u.traceCorrection, { by: c.by, at: c.at.slice(0, 16).replace('T', ' ') })}: {c.before.date || '—'} · {c.before.product || '—'} → {c.after.date} · {c.after.product}</li>)}
      <li>{e.review === 'pending' ? u.tracePending : fill(e.review === 'confirmed' ? u.traceConfirmed : u.traceRejected, { by: e.reviewedBy ?? '—', at: (e.reviewedAt ?? '').slice(0, 16).replace('T', ' ') })}</li>
    </ul>
  </details>;
}

function AddEntry({ lang, onAdd, reviewer, onNeedReviewer }: { lang: Lang; onAdd: (e: BookletEntry) => void; reviewer: boolean; onNeedReviewer: () => void }) {
  const u = UI_TEXT[lang];
  const [date, setDate] = useState('');
  const [product, setProduct] = useState('');
  const [page, setPage] = useState<string>('other');
  const [verified, setVerified] = useState<BookletEntry['verified']>('stamp');
  const valid = !!entryDate(date) && product.trim().length > 0;
  return <form className="add-entry" onSubmit={ev => {
    ev.preventDefault();
    if (!valid) return;
    if (!reviewer) { onNeedReviewer(); return; }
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
