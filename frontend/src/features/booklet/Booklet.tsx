import { useMemo, useState } from 'react';
import { CalcSteps, Citations, MsgList } from '../../components/Citations';
import { DEMO_BOOKLETS, engine, KNOWN_PRODUCT_NAMES, safely, swissDate, t } from '../../integration/engine';
import type { BookletEntry, BookletResult, Lang } from '../../integration/types';
import { fill, UI_TEXT } from '../../i18n/ui';
import type { BookletState, ReviewEntry, Settings } from '../../state';
import { flagsFor, fromPhoto, fromReader, needsReview, newPharmacistEntry, recognised, toEngineEntries, type Flag } from './review';
import { readBookletText } from './extract';
import { readBookletPhoto } from './ocr';

const FLAG_TEXT: Record<Flag, 'flagConfirmed' | 'flagUncertain' | 'flagUnreadable' | 'flagYearOnly' | 'flagNoDate' | 'flagDuplicate' | 'flagUnverified' | 'flagUnrecognised' | 'flagPharmacist' | 'flagPhoto' | 'flagTravel'> = {
  confirmed: 'flagConfirmed', uncertain: 'flagUncertain', unreadable: 'flagUnreadable', yearOnly: 'flagYearOnly', noDate: 'flagNoDate', duplicate: 'flagDuplicate',
  unverified: 'flagUnverified', unrecognised: 'flagUnrecognised', pharmacist: 'flagPharmacist', photo: 'flagPhoto', travel: 'flagTravel',
};
const PAGES = ['dtp', 'influenza', 'tbe', 'mmr', 'other'] as const;
const VERIFIED = ['stamp', 'signature', 'none', 'patient_report', 'copied'] as const;
const DATE_RE = /^\d{4}(-\d{2}-\d{2})?$/;

export function Booklet({ lang, booklet, settings, onChange, onCanton, onUseInCounter }: {
  lang: Lang; booklet: BookletState; settings: Settings;
  onChange: (b: BookletState) => void; onCanton: (c: string) => void; onUseInCounter: (entries: BookletEntry[]) => void;
}) {
  const u = UI_TEXT[lang];
  const [ocr, setOcr] = useState<{ state: 'idle' | 'reading' | 'done' | 'failed'; progress: number; found: number }>({ state: 'idle', progress: 0, found: 0 });
  const pending = booklet.entries.filter(needsReview);
  const ready = pending.length === 0 && booklet.entries.length > 0 && !!booklet.birthDate;

  const assessment = useMemo(() => ready
    ? safely<BookletResult>(() => engine.booklet({ date: settings.date, birthDate: booklet.birthDate, canton: settings.canton, entries: toEngineEntries(booklet.entries) }))
    : null, [ready, booklet, settings]);

  const loadSource = (source: string) => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    setOcr({ state: 'idle', progress: 0, found: 0 });
    if (source === 'empty') { onChange({ source, label: '', birthDate: '', entries: [], photoUrl: null, photo: null }); return; }
    const d = DEMO_BOOKLETS[source];
    onCanton(d.canton);
    onChange({ source, label: `${source} · ${d.patient}`, birthDate: d.birthDate, entries: fromReader(d.entries), photoUrl: null, photo: null });
  };
  const readPhoto = async () => {
    if (!booklet.photo) return;
    setOcr({ state: 'reading', progress: 0, found: 0 });
    try {
      const lines = await readBookletPhoto(booklet.photo, p => setOcr(o => ({ ...o, progress: p })));
      const reading = readBookletText(lines, +settings.date.slice(0, 4), booklet.birthDate || null);
      const found = fromPhoto(reading.entries);
      // a birth date read from the photo only fills an EMPTY field; the pharmacist sees and can change it
      onChange({ ...booklet, birthDate: booklet.birthDate || reading.birthDate || '', entries: [...booklet.entries, ...found] });
      setOcr({ state: 'done', progress: 1, found: found.length });
    } catch {
      setOcr({ state: 'failed', progress: 0, found: 0 });
    }
  };
  const updateEntry = (id: number, patch: Partial<ReviewEntry>) =>
    onChange({ ...booklet, entries: booklet.entries.map(e => e.id === id ? { ...e, ...patch } : e) });
  const removeEntry = (id: number) => onChange({ ...booklet, entries: booklet.entries.filter(e => e.id !== id) });

  return <section aria-labelledby="booklet-title" className="pane">
    <h2 id="booklet-title" className="sr-only">{u.tabBooklet}</h2>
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
      <label className="ctl file"><span>{u.photo}</span>
        <input type="file" accept="image/*" onChange={e => {
          const file = e.target.files?.[0];
          if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
          onChange({ ...booklet, photoUrl: file ? URL.createObjectURL(file) : null, photo: file ?? null });
          setOcr({ state: 'idle', progress: 0, found: 0 });
          e.target.value = '';
        }} />
      </label>
    </div>
    <p className="hint">{u.photoHint}</p>
    {booklet.photoUrl && <figure className="photo">
      <img src={booklet.photoUrl} alt={u.photo} />
      <div className="photo-actions">
        <button type="button" className="primary" disabled={ocr.state === 'reading'} onClick={readPhoto}>{u.readPhoto}</button>
        <button type="button" className="link" onClick={() => { URL.revokeObjectURL(booklet.photoUrl!); onChange({ ...booklet, photoUrl: null, photo: null }); setOcr({ state: 'idle', progress: 0, found: 0 }); }}>{u.photoRemove}</button>
      </div>
      {ocr.state === 'reading' && <p role="status"><progress max={1} value={ocr.progress} aria-label={u.readingPhoto} /> {u.readingPhoto} {Math.round(ocr.progress * 100)} %</p>}
      {ocr.state === 'done' && <p role="status" className="gate ok">{fill(u.photoRead, { n: ocr.found })}</p>}
      {ocr.state === 'failed' && <p role="alert" className="gate">{u.photoFailed}</p>}
    </figure>}

    <h3>{u.entries}</h3>
    {booklet.entries.length > 0 && <div className="table-wrap"><table className="entries">
      <thead><tr><th>{u.entryDate}</th><th>{u.entryProduct}</th><th>{u.entryRaw}</th><th>{u.entryVerified}</th><th>{u.entryState}</th><th>{u.entryActions}</th></tr></thead>
      <tbody>{booklet.entries.map(e => <EntryRow key={e.id} e={e} all={booklet.entries} lang={lang}
        onUpdate={p => updateEntry(e.id, p)} onRemove={() => removeEntry(e.id)} />)}</tbody>
    </table></div>}
    <AddEntry lang={lang} onAdd={e => onChange({ ...booklet, entries: [...booklet.entries, newPharmacistEntry(e)] })} />

    {booklet.entries.length > 0 && (pending.length
      ? <p className="gate" role="status">{fill(u.reviewGate, { n: pending.length })}</p>
      : <p className="gate ok" role="status">{u.reviewDone}</p>)}
    {booklet.entries.length > 0 && !booklet.birthDate && <p className="gate" role="status">{u.needBirthDate}</p>}

    {assessment && !assessment.ok && <p className="error" role="alert">{u.engineError}</p>}
    {assessment?.ok && <BookletAssessment r={assessment.value} lang={lang}
      onUse={() => onUseInCounter(toEngineEntries(booklet.entries))} />}
  </section>;
}

function EntryRow({ e, all, lang, onUpdate, onRemove }: {
  e: ReviewEntry; all: ReviewEntry[]; lang: Lang; onUpdate: (p: Partial<ReviewEntry>) => void; onRemove: () => void;
}) {
  const u = UI_TEXT[lang];
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(e.date);
  const [product, setProduct] = useState(e.product);
  const [verified, setVerified] = useState<BookletEntry['verified']>(e.verified ?? 'stamp');
  const flags = flagsFor(e, all);
  const hit = recognised(e);
  const blocking = needsReview(e);
  const validEdit = DATE_RE.test(date) && product.trim().length > 0;
  return <tr className={blocking ? 'needs-review' : e.legible === false ? 'unreadable' : ''}>
    <td>{editing ? <input aria-label={u.entryDate} value={date} placeholder="YYYY-MM-DD" onChange={x => setDate(x.target.value)} /> : (swissDate(e.date) || '—')}</td>
    <td>{editing
      ? <input aria-label={u.entryProduct} list="known-products" value={product} onChange={x => setProduct(x.target.value)} />
      : <>{e.legible === false ? '—' : e.product || '—'}{hit && <div className="sub">{u.recognisedAs} {hit.product.antigens.join(' + ')}</div>}</>}</td>
    <td className="raw">{e.raw}</td>
    <td>{editing
      ? <select aria-label={u.entryVerified} value={verified} onChange={x => setVerified(x.target.value as BookletEntry['verified'])}>{VERIFIED.map(v => <option key={v} value={v}>{u.verifiedOpt[v]}</option>)}</select>
      : e.verified ? u.verifiedOpt[e.verified] : '—'}</td>
    <td><span className="flags">{flags.map(f => <span key={f} className={`flag flag-${f}`}>{u[FLAG_TEXT[f]]}</span>)}</span></td>
    <td className="actions">
      {editing ? <>
        <button type="button" disabled={!validEdit} onClick={() => { onUpdate({ date, product: product.trim(), verified, legible: true, reviewed: true }); setEditing(false); }}>{u.save}</button>
        <button type="button" onClick={() => { setDate(e.date); setProduct(e.product); setVerified(e.verified ?? 'stamp'); setEditing(false); }}>{u.cancel}</button>
      </> : <>
        {blocking && e.legible !== false && hit && e.date && <button type="button" onClick={() => onUpdate({ legible: true, reviewed: true })}>{u.confirm}</button>}
        <button type="button" onClick={() => setEditing(true)}>{u.correct}</button>
        {e.legible !== false && <button type="button" onClick={() => onUpdate({ legible: false, reviewed: true })}>{u.cantRead}</button>}
        {blocking && e.legible === false && <button type="button" onClick={() => onUpdate({ reviewed: true })}>{u.confirm}</button>}
        {e.origin !== 'reader' && <button type="button" onClick={onRemove}>{u.delete}</button>}
      </>}
    </td>
  </tr>;
}

function AddEntry({ lang, onAdd }: { lang: Lang; onAdd: (e: BookletEntry) => void }) {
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
    <button type="submit" disabled={!valid}>{u.add}</button>
  </form>;
}

function BookletAssessment({ r, lang, onUse }: { r: BookletResult; lang: Lang; onUse: () => void }) {
  const u = UI_TEXT[lang];
  return <div className="assessment">
    <div className="assess-head">
      <h3>{u.statusTitle}</h3>
      <button type="button" className="primary" onClick={onUse}>{u.useInCounter}</button>
    </div>
    {r.problems.length > 0 && <div className="flagged"><strong>{u.problems}</strong><MsgList items={r.problems} group="problem" lang={lang} /></div>}
    <div className="results">
      {r.statuses.map(s => <article key={s.vaccine} className={`card st-${s.status}`} data-status={s.status}>
        <header className="card-head"><div>
          <h4 className="vname">{t(lang, 'vaccine', s.vaccine)}</h4>
          <div className="verdict">{t(lang, 'status', s.status)}{s.due ? ` · ${u.due} ${swissDate(s.due)}` : ''}</div>
        </div></header>
        <CalcSteps steps={s.calc} lang={lang} />
        <MsgList items={s.notes} group="note" lang={lang} />
        <div className="srcline"><Citations ids={s.cite} lang={lang} /></div>
      </article>)}
    </div>
    {r.otherVaccines.length > 0 && <div className="other"><strong>{u.other}</strong>
      <ul>{r.otherVaccines.map((o, i) => <li key={i}>{swissDate(o.date)} · {o.antigens.join(', ')}</li>)}</ul></div>}
  </div>;
}
