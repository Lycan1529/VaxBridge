import { useEffect, useRef, useState } from 'react';
import { DEMO_BOOKLETS, KNOWN_PRODUCT_NAMES, swissDate } from '../../integration/engine';
import type { BookletEntry, Lang } from '../../integration/types';
import { extractionRecord } from '../../integration/v1';
import { fill, UI_TEXT } from '../../i18n/ui';
import { nextBookletId, type BookletState, type ReviewEntry, type Settings } from '../../state';
import { corrected, flagsFor, fromPhoto, fromReader, needsReview, newPharmacistEntry, recognised, type Flag } from './review';
import { readBookletText } from './extract';
import { readBookletPhoto } from './ocr';
import { Icon } from '../../components/Icon';
import { compareReadings, secondRead, secondReaderAvailable, type AiEntry, type SecondCheck } from './secondReader';

const FLAG_TEXT: Record<Flag, 'flagConfirmed' | 'flagRejected' | 'flagCorrected' | 'flagUncertain' | 'flagUnreadable' | 'flagYearOnly' | 'flagNoDate' | 'flagDuplicate' | 'flagUnverified' | 'flagUnrecognised' | 'flagPharmacist' | 'flagPhoto' | 'flagTravel'> = {
  confirmed: 'flagConfirmed', rejected: 'flagRejected', corrected: 'flagCorrected', uncertain: 'flagUncertain', unreadable: 'flagUnreadable', yearOnly: 'flagYearOnly', noDate: 'flagNoDate', duplicate: 'flagDuplicate',
  unverified: 'flagUnverified', unrecognised: 'flagUnrecognised', pharmacist: 'flagPharmacist', photo: 'flagPhoto', travel: 'flagTravel',
};
const PAGES = ['dtp', 'influenza', 'tbe', 'mmr', 'other'] as const;
const VERIFIED = ['stamp', 'signature', 'none', 'patient_report', 'copied'] as const;
const DATE_RE = /^\d{4}(-\d{2}-\d{2})?$/;

/**
 * Booklet review. This tab only TRANSCRIBES and lets the pharmacist confirm, correct or reject each line.
 * It shows no vaccination status: assessments come only from the shared v1 adapter (counter tab).
 */
export function Booklet({ lang, booklet, settings, onChange, onUpdate, onCanton, onReviewer, onSecondReader, onUseInCounter }: {
  lang: Lang; booklet: BookletState; settings: Settings;
  onChange: (b: BookletState) => void; onUpdate: (f: (b: BookletState) => BookletState) => void; onCanton: (c: string) => void; onReviewer: (r: string) => void; onSecondReader: (on: boolean) => void; onUseInCounter: (entries: ReviewEntry[]) => void;
}) {
  const u = UI_TEXT[lang];
  const [ocr, setOcr] = useState<{ state: 'idle' | 'reading' | 'done' | 'failed'; progress: number; found: number }>({ state: 'idle', progress: 0, found: 0 });
  const [aiAvailable, setAiAvailable] = useState(false);
  const [second, setSecond] = useState<{ state: 'idle' | 'reading' | 'done' | 'failed'; counts?: Record<string, number>; error?: string }>({ state: 'idle' });
  useEffect(() => { let live = true; void secondReaderAvailable().then(ok => { if (live) setAiAvailable(ok); }); return () => { live = false; }; }, []);
  const useAi = aiAvailable && settings.secondReader === true;
  const current = useRef(booklet);
  current.current = booklet;
  const pending = booklet.entries.filter(needsReview);
  const ready = pending.length === 0 && booklet.entries.length > 0;
  const reviewer = settings.reviewer.trim();
  const stamp = () => new Date().toISOString();

  const loadSource = (source: string) => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    setOcr({ state: 'idle', progress: 0, found: 0 });
    if (source === 'empty') { onChange({ id: nextBookletId(), source, label: '', birthDate: '', entries: [], photoUrl: null, photo: null }); return; }
    const d = DEMO_BOOKLETS[source];
    onCanton(d.canton);
    onChange({ id: nextBookletId(), source, label: `${source} · ${d.patient}`, birthDate: d.birthDate, entries: fromReader(d.entries), photoUrl: null, photo: null });
  };
  const readPhoto = async (photo: Blob | null = booklet.photo, id: number = booklet.id) => {
    if (!photo) return;
    setOcr({ state: 'reading', progress: 0, found: 0 });
    // the second reader starts at the same time; its answer is only compared once the device reading is in
    const ai = useAi ? secondRead(photo).then(r => ({ r }), (e: Error) => ({ e })) : null;
    setSecond(useAi ? { state: 'reading' } : { state: 'idle' });
    try {
      const lines = await readBookletPhoto(photo, p => setOcr(o => ({ ...o, progress: p })));
      // the result is applied to the CURRENT booklet, and only if it is still the same booklet and the same photo:
      // a reading that finishes after "New person", another booklet or another/removed photo is discarded
      const same = (b: BookletState) => b.id === id && b.photo === photo;
      if (!same(current.current)) { setOcr({ state: 'idle', progress: 0, found: 0 }); return; }
      const reading = readBookletText(lines, +settings.date.slice(0, 4), current.current.birthDate || null);
      const found = fromPhoto(reading.entries);
      // a birth date read from the photo only fills an EMPTY field; the pharmacist sees and can change it
      onUpdate(b => same(b) ? { ...b, birthDate: b.birthDate || reading.birthDate || '', entries: [...b.entries, ...found] } : b);
      setOcr({ state: 'done', progress: 1, found: found.length });
      if (ai) {
        const out = await ai;
        if (!same(current.current)) { setSecond({ state: 'idle' }); return; }
        if ('e' in out) { setSecond({ state: 'failed', error: out.e.message }); return; }
        const { checks, extra } = compareReadings(found, out.r.entries);
        onUpdate(b => same(b) ? { ...b, entries: b.entries.map(e => checks[e.id] ? { ...e, second: checks[e.id] } : e), secondExtra: [...(b.secondExtra ?? []), ...extra] } : b);
        const n = (s: SecondCheck['status']) => Object.values(checks).filter(c => c.status === s).length;
        setSecond({ state: 'done', counts: { agree: n('agree'), differs: n('differs'), missing: n('missing'), extra: extra.length } });
      }
    } catch {
      setOcr({ state: 'failed', progress: 0, found: 0 });
      setSecond({ state: 'idle' });
    }
  };
  /** A photo from the camera (or a file). The camera path starts reading at once: one tap per booklet page. */
  const setPhoto = (file: File | null, read: boolean) => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    const id = booklet.id;
    onUpdate(b => b.id !== id ? b : { ...b, photoUrl: file ? URL.createObjectURL(file) : null, photo: file ?? null });
    setOcr({ state: 'idle', progress: 0, found: 0 });
    setSecond({ state: 'idle' });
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
        <input className="sr-only" type="file" accept="image/*" capture="environment" disabled={ocr.state === 'reading'} onChange={e => {
          setPhoto(e.target.files?.[0] ?? null, true);
          e.target.value = '';
        }} />
      </label>
      {aiAvailable && <div className="second-toggle">
        <label><input type="checkbox" checked={settings.secondReader === true} onChange={e => onSecondReader(e.target.checked)} /> {u.secondToggle}</label>
        <small>{u.secondNote}</small>
      </div>}
    </div>
    <div className="input-row">
      <label className="ctl"><span>{u.bookletStart}</span>
        <select value={booklet.source} onChange={e => loadSource(e.target.value)}>
          <option value="empty">{u.emptyBooklet}</option>
          {Object.entries(DEMO_BOOKLETS).map(([k, b]) => <option key={k} value={k}>{u.demoBooklet}: {k} · {b.patient} · {b.canton}</option>)}
        </select>
      </label>
      <label className="ctl"><span>{u.birthDate}</span>
        <input type="date" value={booklet.birthDate} onChange={e => onChange({ ...booklet, birthDate: e.target.value })} />
      </label>
      <label className="ctl"><span>{u.reviewer}</span>
        <input value={settings.reviewer} maxLength={12} placeholder={u.reviewerPlaceholder} autoComplete="off" onChange={e => onReviewer(e.target.value)} />
      </label>
      <label className="ctl file"><span>{u.photo}</span>
        <input type="file" accept="image/*" onChange={e => {
          setPhoto(e.target.files?.[0] ?? null, false);
          e.target.value = '';
        }} />
      </label>
    </div>
    <p className="hint">{u.photoHint}</p>
    {!reviewer && booklet.entries.length > 0 && <p className="gate" role="status">{u.reviewerNeeded}</p>}
    {booklet.photoUrl && <figure className="photo">
      <img src={booklet.photoUrl} alt={u.photo} />
      <div className="photo-actions">
        <button type="button" className="primary" disabled={ocr.state === 'reading'} onClick={() => readPhoto()}>{u.readPhoto}</button>
        <button type="button" className="link" onClick={() => { URL.revokeObjectURL(booklet.photoUrl!); onChange({ ...booklet, photoUrl: null, photo: null }); setOcr({ state: 'idle', progress: 0, found: 0 }); }}>{u.photoRemove}</button>
      </div>
      {ocr.state === 'reading' && <p role="status"><progress max={1} value={ocr.progress} aria-label={u.readingPhoto} /> {u.readingPhoto} {Math.round(ocr.progress * 100)} %</p>}
      {ocr.state === 'done' && <p role="status" className="gate ok">{fill(u.photoRead, { n: ocr.found })}</p>}
      {ocr.state === 'failed' && <p role="alert" className="gate">{u.photoFailed}</p>}
      {second.state === 'reading' && <p role="status" className="second-status">{u.secondRunning}</p>}
      {second.state === 'done' && second.counts && <p role="status" className="second-status done">{fill(u.secondDone, Object.fromEntries(Object.entries(second.counts).map(([k, v]) => [k, String(v)])))}</p>}
      {second.state === 'failed' && <p role="alert" className="gate">{fill(u.secondFailed, { code: second.error ?? '' })}</p>}
    </figure>}

    <h3>{u.entries}</h3>
    {booklet.entries.length > 0 && <div className="table-wrap"><table className="entries">
      <thead><tr><th>{u.entryDate}</th><th>{u.entryProduct}</th><th>{u.entryRaw}</th><th>{u.entryVerified}</th><th>{u.entryState}</th><th>{u.entryActions}</th></tr></thead>
      <tbody>{booklet.entries.map(e => <EntryRow key={e.id} e={e} all={booklet.entries} lang={lang} reviewer={reviewer}
        onConfirm={() => updateEntry(e.id, { review: 'confirmed', legible: true, reviewedBy: reviewer, reviewedAt: stamp() })}
        onReject={legible => updateEntry(e.id, { review: 'rejected', reviewedBy: reviewer, reviewedAt: stamp(), ...(legible === false ? { legible: false } : {}) })}
        onCorrect={after => updateEntry(e.id, x => corrected(x, after, reviewer, stamp()))}
        onRemove={() => removeEntry(e.id)} />)}</tbody>
    </table></div>}
    {(booklet.secondExtra?.length ?? 0) > 0 && <SecondExtra extra={booklet.secondExtra!} lang={lang} />}
    <AddEntry lang={lang} disabled={!reviewer} onAdd={e => onChange({ ...booklet, entries: [...booklet.entries, newPharmacistEntry(e, reviewer, stamp())] })} />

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

function EntryRow({ e, all, lang, reviewer, onConfirm, onReject, onCorrect, onRemove }: {
  e: ReviewEntry; all: ReviewEntry[]; lang: Lang; reviewer: string;
  onConfirm: () => void; onReject: (legible?: false) => void; onCorrect: (after: Pick<BookletEntry, 'date' | 'product' | 'verified'>) => void; onRemove: () => void;
}) {
  const u = UI_TEXT[lang];
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(e.date);
  const [product, setProduct] = useState(e.product);
  const [verified, setVerified] = useState<BookletEntry['verified'] | ''>(e.verified ?? '');
  const flags = flagsFor(e, all);
  const hit = recognised(e);
  const pending = needsReview(e);
  const validEdit = DATE_RE.test(date) && product.trim().length > 0;
  const can = !!reviewer;
  return <tr className={pending ? 'needs-review' : e.review === 'rejected' ? 'unreadable' : ''} data-review={e.review}>
    <td>{editing ? <input aria-label={u.entryDate} value={date} placeholder="YYYY-MM-DD" onChange={x => setDate(x.target.value)} /> : (swissDate(e.date) || '—')}</td>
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
        <button type="button" disabled={!validEdit || !can} onClick={() => { onCorrect({ date, product: product.trim(), verified: verified || undefined }); setEditing(false); }}>{u.save}</button>
        <button type="button" onClick={() => { setDate(e.date); setProduct(e.product); setVerified(e.verified ?? ''); setEditing(false); }}>{u.cancel}</button>
      </> : <>
        {pending && e.legible !== false && <button type="button" disabled={!can} onClick={onConfirm}>{u.confirm}</button>}
        <button type="button" disabled={!can} onClick={() => setEditing(true)}>{u.correct}</button>
        {e.review !== 'rejected' && <button type="button" disabled={!can} onClick={() => onReject()}>{u.doesNotCount}</button>}
        {e.review !== 'rejected' && e.legible !== false && <button type="button" disabled={!can} onClick={() => onReject(false)}>{u.cantRead}</button>}
        {e.origin !== 'reader' && <button type="button" onClick={onRemove}>{u.delete}</button>}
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

function SecondExtra({ extra, lang }: { extra: AiEntry[]; lang: Lang }) {
  const u = UI_TEXT[lang];
  return <section className="second-extra" aria-label={fill(u.secondExtraTitle, { n: String(extra.length) })}>
    <h4>{fill(u.secondExtraTitle, { n: String(extra.length) })}</h4>
    <ul>{extra.map((x, i) => <li key={i}><strong>{swissDate(x.date) || x.date || '—'} · {x.product || '—'}</strong> <span className="raw">{x.text}</span></li>)}</ul>
    <p className="hint">{u.secondExtraHint}</p>
  </section>;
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

function AddEntry({ lang, onAdd, disabled }: { lang: Lang; onAdd: (e: BookletEntry) => void; disabled: boolean }) {
  const u = UI_TEXT[lang];
  const [date, setDate] = useState('');
  const [product, setProduct] = useState('');
  const [page, setPage] = useState<string>('other');
  const [verified, setVerified] = useState<BookletEntry['verified']>('stamp');
  const valid = DATE_RE.test(date) && product.trim().length > 0;
  return <form className="add-entry" onSubmit={ev => {
    ev.preventDefault();
    if (!valid) return;
    onAdd({ date, product: product.trim(), raw: product.trim(), page, verified });
    setDate(''); setProduct('');
  }}>
    <datalist id="known-products">{KNOWN_PRODUCT_NAMES.map(n => <option key={n} value={n} />)}</datalist>
    <strong>{u.addEntry}</strong>
    <label><span>{u.entryDate}</span><input value={date} placeholder="YYYY-MM-DD / YYYY" onChange={e => setDate(e.target.value)} /></label>
    <label><span>{u.entryProduct}</span><input list="known-products" value={product} onChange={e => setProduct(e.target.value)} /></label>
    <label><span>{u.entryPage}</span><select value={page} onChange={e => setPage(e.target.value)}>{PAGES.map(p => <option key={p} value={p}>{u.pageOpt[p]}</option>)}</select></label>
    <label><span>{u.entryVerified}</span><select value={verified} onChange={e => setVerified(e.target.value as BookletEntry['verified'])}>{VERIFIED.map(v => <option key={v} value={v}>{u.verifiedOpt[v]}</option>)}</select></label>
    <button type="submit" disabled={!valid || disabled}>{u.add}</button>
  </form>;
}
