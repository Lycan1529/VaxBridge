/*
 * Vaccination timeline review: the booklet's entries in date order, each traceable to the place on the photo
 * where it was read. The pharmacist confirms, corrects, marks unclear / information missing, or rejects each one.
 * Nothing here decides anything clinical; only confirmed and corrected entries go on to the assessment.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { KNOWN_PRODUCT_NAMES, swissDate } from '../../integration/engine';
import { parseSwissDate, toSwiss } from '../../components/DateField';
import type { BookletEntry, Lang } from '../../integration/types';
import { UI_TEXT } from '../../i18n/ui';
import type { Photo, ReviewEntry, TimelineState } from '../../state';
import type { Box } from './ocr';
import { blockers, corrected, flagsFor, needsReview, recognised, reviewed, type Flag } from './review';
import { pagesOf } from './timelineHandoff';
import { TL_TEXT, type TlText } from './timelineText';
import { Icon } from '../../components/Icon';
import type { SecondCheck } from './secondReader';

const VERIFIED = ['stamp', 'signature', 'none', 'patient_report', 'copied'] as const;
const FLAG_TEXT: Partial<Record<Flag, 'flagPhoto' | 'flagUncertain' | 'flagUnreadable' | 'flagYearOnly' | 'flagDuplicate' | 'flagUnverified' | 'flagUnrecognised' | 'flagPharmacist' | 'flagTravel'>> = {
  photo: 'flagPhoto', uncertain: 'flagUncertain', unreadable: 'flagUnreadable', yearOnly: 'flagYearOnly', duplicate: 'flagDuplicate', unverified: 'flagUnverified', unrecognised: 'flagUnrecognised', pharmacist: 'flagPharmacist', travel: 'flagTravel',
};
const entryDate = (text: string): string | null => (/^\d{4}$/.test(text.trim()) ? text.trim() : parseSwissDate(text));
const shownDate = (stored: string) => (/^\d{4}$/.test(stored) ? stored : toSwiss(stored));
const full = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
const time = (at?: string) => (at ?? '').slice(0, 16).replace('T', ' ');

/** Date order: entries with a full date oldest first; year-only and undated entries last (no day is ever invented). */
export function chronological(entries: ReviewEntry[]): ReviewEntry[] {
  return [...entries].sort((a, b) => (full(a.date) && full(b.date) ? a.date.localeCompare(b.date) : full(a.date) ? -1 : full(b.date) ? 1 : 0) || a.id - b.id);
}

export function Timeline({ lang, entries, photos, reviewer, used, onUpdate, onRemove }: {
  lang: Lang; entries: ReviewEntry[]; photos: Photo[]; reviewer: string; used: Set<number> | null;
  onUpdate: (id: number, f: (e: ReviewEntry) => ReviewEntry) => void; onRemove: (id: number) => void;
}) {
  const withImages = photos.length > 0;
  const t = TL_TEXT[lang];
  const n = entries.length;
  const count = (f: (e: ReviewEntry) => boolean) => entries.filter(f).length;
  const ok = count(e => e.review === 'confirmed'), no = count(e => e.review === 'rejected'), open = n - ok - no;
  return <>
    {n > 0 && <div className="tl-progress" data-testid="tl-progress">
      <span className="tl-progress-text">{t.progress.replace('{done}', String(ok + no)).replace('{n}', String(n))}</span>
      <span className="tl-progress-bar" aria-hidden="true">
        {ok > 0 && <i className="ok" style={{ flexGrow: ok }} />}{open > 0 && <i className="open" style={{ flexGrow: open }} />}{no > 0 && <i className="no" style={{ flexGrow: no }} />}
      </span>
      <span className="tl-progress-keys"><span className="k ok">{t.states.confirmed} {ok}</span><span className="k open">{t.states.needs_review} {open}</span><span className="k no">{t.states.rejected} {no}</span></span>
    </div>}
    <ol className="timeline" aria-label={t.title}>
      {chronological(entries).map((e, i) => <Item key={e.id} index={i} e={e} all={entries} lang={lang} photos={photos} withImages={withImages} reviewer={reviewer}
        used={used ? used.has(e.id) : null} onUpdate={f => onUpdate(e.id, f)} onRemove={() => onRemove(e.id)} />)}
    </ol>
  </>;
}

function Item({ index, e, all, lang, photos, withImages, reviewer, used, onUpdate, onRemove }: {
  index: number; e: ReviewEntry; all: ReviewEntry[]; lang: Lang; photos: Photo[]; withImages: boolean; reviewer: string; used: boolean | null;
  onUpdate: (f: (e: ReviewEntry) => ReviewEntry) => void; onRemove: () => void;
}) {
  const u = UI_TEXT[lang], t = TL_TEXT[lang];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState('');
  const pages = pagesOf(photos);
  const page = pages.find(p => p.photo.id === e.photoId && p.half === e.photoPage) ?? null;
  const stop = blockers(e, withImages);
  const hit = recognised(e);
  const pending = needsReview(e);
  const at = () => new Date().toISOString();
  const act = (state: TimelineState) => { onUpdate(x => reviewed(x, state, reviewer, at(), notes.trim())); setNotes(''); };
  const flags = flagsFor(e, all).filter(f => FLAG_TEXT[f]);
  return <li className={`tl-item state-${e.state}${open ? ' is-open' : ''}`} data-review={e.review} data-state={e.state} data-testid={`tl-${e.id}`} style={{ '--i': index } as CSSProperties}>
    <span className="tl-dot" aria-hidden="true" />
    <div className="tl-card">
      <div className="tl-head">
        <span className="tl-date">{e.date ? swissDate(e.date) || e.date : t.undated}</span>
        <span className="tl-label">{e.legible === false ? '—' : e.product || '—'}{hit && <small> · {hit.product.antigens.join(' + ')}</small>}</span>
        <span className={`tl-badge badge-${e.state}`} data-testid="tl-state">{t.states[e.state]}</span>
      </div>
      <div className="tl-meta">
        <span>{page ? `${t.page} ${page.index}` : withImages ? t.noPage : t.reasons[e.readBy ?? 'transcript']}</span>
        <span>{t.confidence}: {e.confidence == null ? t.unknownConfidence : `${Math.round(e.confidence * 100)} %`}</span>
        {e.verified && <span>{u.verifiedOpt[e.verified]}</span>}
        {used !== null && e.review === 'confirmed' && <span className={used ? 'tl-used' : ''}>{used ? t.used : t.notUsed}</span>}
        {flags.map(f => <span key={f} className={`flag flag-${f}`}>{u[FLAG_TEXT[f]!]}</span>)}
      </div>
      {pending && e.second && <p className="tl-second"><SecondBadge c={e.second} lang={lang} /></p>}
      {pending && stop.length > 0 && <p className="tl-blockers" data-testid="tl-blockers"><strong>{t.blocked}:</strong> {stop.map(b => t.blockers[b]).join(' · ')}</p>}
      {pending && stop.includes('outOfScope') && <p className="hint">{t.outOfScopeHint}</p>}
      {e.notes && <p className="tl-note">{t.notes}: {e.notes}</p>}
      <div className="actions tl-actions">
        {pending && e.legible !== false && <button type="button" className="act-main" disabled={stop.length > 0} onClick={() => act('confirmed')}>{u.confirm}</button>}
        <button type="button" onClick={() => { setOpen(true); setEditing(true); }}>{u.correct}</button>
        {e.state !== 'unclear' && <button type="button" className="act-quiet" onClick={() => act('unclear')}>{t.actUnclear}</button>}
        {e.state !== 'information_missing' && pending && <button type="button" className="act-quiet" onClick={() => act('information_missing')}>{t.actMissing}</button>}
        {e.review !== 'rejected' && <button type="button" className="act-quiet" onClick={() => act('rejected')}>{u.doesNotCount}</button>}
        {e.origin === 'pharmacist' && <button type="button" className="act-quiet" onClick={onRemove}>{u.delete}</button>}
        <button type="button" className="link" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? t.hide : t.details}</button>
      </div>
      {open && <Detail e={e} lang={lang} page={page} pages={pages} withImages={withImages} reviewer={reviewer} editing={editing} setEditing={setEditing}
        notes={notes} setNotes={setNotes} onUpdate={onUpdate} />}
    </div>
  </li>;
}

type PageRef = ReturnType<typeof pagesOf>[number];

function Detail({ e, lang, page, pages, withImages, reviewer, editing, setEditing, notes, setNotes, onUpdate }: {
  e: ReviewEntry; lang: Lang; page: PageRef | null; pages: PageRef[]; withImages: boolean; reviewer: string; editing: boolean; setEditing: (b: boolean) => void;
  notes: string; setNotes: (s: string) => void; onUpdate: (f: (e: ReviewEntry) => ReviewEntry) => void;
}) {
  const u = UI_TEXT[lang], t = TL_TEXT[lang];
  const [selecting, setSelecting] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [onPageId, setOnPageId] = useState(page?.id ?? pages[0]?.id ?? '');
  const shown = pages.find(p => p.id === onPageId) ?? page ?? pages[0] ?? null;
  const [date, setDate] = useState(shownDate(e.date));
  const [product, setProduct] = useState(e.product);
  const [verified, setVerified] = useState<BookletEntry['verified'] | ''>(e.verified ?? '');
  const valid = !!entryDate(date) && product.trim().length > 0;
  const o = e.original;
  const markRegion = (box: Box) => {
    if (!shown) return;
    onUpdate(x => corrected(x, { date: x.date, product: x.product, verified: x.verified, photoId: shown.photo.id, photoPage: shown.half, box }, reviewer, new Date().toISOString(), withImages, false));
    setSelecting(false);
  };
  return <div className="tl-detail">
    {withImages && <div className="tl-source">
      <h4>{t.region}</h4>
      {page && e.box && !selecting && <button type="button" className="tl-zoom-btn" onClick={() => setZoom(true)} aria-label={`${t.region} – ${t.zoom}`}>
        <CropView page={page} box={e.box} label={t.region} /><span className="tl-zoom-hint" aria-hidden="true"><Icon name="search" size={14} /> {t.zoom}</span>
      </button>}
      {zoom && page && e.box && <Zoom page={page} box={e.box} t={t} onClose={() => setZoom(false)} />}
      {(!e.box || !page) && !selecting && <p className="gate">{t.noRegion}</p>}
      {e.box && e.boxBy && <p className="hint">{t.regionBy[e.boxBy]}</p>}
      {shown && <>
        {pages.length > 1 && selecting && <label className="ctl"><span>{t.page}</span>
          <select value={shown.id} onChange={x => setOnPageId(x.target.value)}>{pages.map(p => <option key={p.id} value={p.id}>{t.page} {p.index}</option>)}</select></label>}
        <details open={selecting || !e.box}><summary>{t.fullPage} ({t.page} {shown.index})</summary>
          <PageView page={shown} box={!selecting && page?.id === shown.id ? e.box ?? null : null} selecting={selecting} onSelect={markRegion} label={`${t.page} ${shown.index}`} />
        </details>
        {selecting ? <><p className="hint">{t.selectHint}</p><button type="button" onClick={() => setSelecting(false)}>{t.cancelSelect}</button></>
          : <button type="button" onClick={() => { setSelecting(true); setOnPageId(page?.id ?? shown.id); }}>{t.selectRegion}</button>}
      </>}
    </div>}
    <dl className="tl-facts">
      <div><dt>{t.extracted}</dt><dd className="raw">{o.raw ? `«${o.raw}»` : t.none}</dd></div>
      <div><dt>{t.why}</dt><dd>{t.reasons[e.readBy ?? 'transcript']}</dd></div>
      <div><dt>{t.original}</dt><dd>{o.date ? shownDate(o.date) : t.none} · {o.product || t.none}</dd></div>
      <div><dt>{t.confidence}</dt><dd>{e.confidence == null ? t.unknownConfidence : `${Math.round(e.confidence * 100)} %`}</dd></div>
    </dl>
    {editing && <div className="tl-edit">
      <label><span>{u.entryDate}</span><input aria-label={u.entryDate} className="datefield" inputMode="numeric" value={date} placeholder={u.datePlaceholder} onChange={x => setDate(x.target.value)} /></label>
      <label><span>{u.entryProduct}</span><input aria-label={u.entryProduct} list="known-products" value={product} onChange={x => setProduct(x.target.value)} /></label>
      <label><span>{t.documentation}</span><select aria-label={u.entryVerified} value={verified} onChange={x => setVerified(x.target.value as BookletEntry['verified'] | '')}>
        <option value="">{u.unknown}</option>{VERIFIED.map(v => <option key={v} value={v}>{u.verifiedOpt[v]}</option>)}</select></label>
      <datalist id="known-products">{KNOWN_PRODUCT_NAMES.map(n => <option key={n} value={n} />)}</datalist>
      <button type="button" className="primary" disabled={!valid} onClick={() => {
        onUpdate(x => corrected(x, { date: entryDate(date)!, product: product.trim(), verified: verified || undefined, legible: true }, reviewer, new Date().toISOString(), withImages, true, notes.trim()));
        setNotes(''); setEditing(false);
      }}>{t.saveCorrection}</button>
      <button type="button" onClick={() => setEditing(false)}>{u.cancel}</button>
    </div>}
    <label className="tl-notes"><span>{t.notes}</span><input value={notes} maxLength={200} placeholder={t.notesPlaceholder} onChange={x => setNotes(x.target.value)} autoComplete="off" /></label>
    {(e.corrections.length > 0 || e.actions.length > 0) && <details className="trace" open><summary>{t.history}</summary><ul>
      {[...e.corrections.map(c => ({ at: c.at, text: `${u.correct}${c.by ? ` (${t.by} ${c.by})` : ''}: ${c.before.date || '—'} · ${c.before.product || '—'} → ${c.after.date || '—'} · ${c.after.product || '—'}${c.after.box !== c.before.box ? ` · ${t.region}` : ''}` })),
        ...e.actions.map(a => ({ at: a.at, text: `${t.states[a.state]}${a.by ? ` (${t.by} ${a.by})` : ''}${a.notes ? ` – ${a.notes}` : ''}` }))]
        .sort((a, b) => a.at.localeCompare(b.at)).map((x, i) => <li key={i}>{time(x.at)} · {x.text}</li>)}
    </ul></details>}
  </div>;
}

/** Where a booklet page sits on its photo (a spread holds two pages side by side). */
function pageRect(p: PageRef) {
  const w = p.photo.spread ? Math.floor(p.photo.width / 2) : p.photo.width;
  return { x: p.photo.spread ? p.half * w : 0, w, h: p.photo.height };
}

/** The highlighted place, cut out of the original photo (with a little margin around it). */
export function CropView({ page, box, label }: { page: PageRef; box: Box; label: string }) {
  const r = pageRect(page);
  const mx = 0.04, my = Math.max(0.02, box.height * 0.8);
  const x0 = Math.max(0, box.x - mx), y0 = Math.max(0, box.y - my), x1 = Math.min(1, box.x + box.width + mx), y1 = Math.min(1, box.y + box.height + my);
  const cw = (x1 - x0) * r.w, ch = (y1 - y0) * r.h;
  return <div className="tl-crop" role="img" aria-label={label} data-testid="tl-crop" style={{ aspectRatio: `${cw} / ${ch}` }}>
    <img src={page.photo.url} alt="" draggable={false} style={{ width: `${page.photo.width / cw * 100}%`, height: `${page.photo.height / ch * 100}%`, left: `${-(r.x + x0 * r.w) / cw * 100}%`, top: `${-(y0 * r.h) / ch * 100}%` }} />
    <span className="tl-mark" style={{ left: `${(box.x - x0) / (x1 - x0) * 100}%`, top: `${(box.y - y0) / (y1 - y0) * 100}%`, width: `${box.width / (x1 - x0) * 100}%`, height: `${box.height / (y1 - y0) * 100}%` }} />
  </div>;
}

/** The whole booklet page with the place marked; in selecting mode a rectangle is dragged to mark it. */
function PageView({ page, box, selecting, onSelect, label }: { page: PageRef; box: Box | null; selecting: boolean; onSelect: (b: Box) => void; label: string }) {
  const r = pageRect(page);
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ x: number; y: number; x2: number; y2: number } | null>(null);
  const rel = (ev: PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (ev.clientX - b.left) / (b.width || 1))), y: Math.min(1, Math.max(0, (ev.clientY - b.top) / (b.height || 1))) };
  };
  const shown = drag ? { x: Math.min(drag.x, drag.x2), y: Math.min(drag.y, drag.y2), width: Math.abs(drag.x2 - drag.x), height: Math.abs(drag.y2 - drag.y) } : box;
  return <div ref={ref} className={`tl-page${selecting ? ' selecting' : ''}`} role="img" aria-label={label} data-testid="tl-page" style={{ aspectRatio: `${r.w} / ${r.h}` }}
    onPointerDown={selecting ? ev => { ev.preventDefault(); (ev.target as Element).setPointerCapture?.(ev.pointerId); const p = rel(ev); setDrag({ ...p, x2: p.x, y2: p.y }); } : undefined}
    onPointerMove={selecting && drag ? ev => { const p = rel(ev); setDrag(d => d && { ...d, x2: p.x, y2: p.y }); } : undefined}
    onPointerUp={selecting && drag ? () => { const b = shown!; setDrag(null); if (b.width > 0.01 && b.height > 0.005) onSelect(b); } : undefined}>
    <img src={page.photo.url} alt="" draggable={false} style={{ width: `${page.photo.width / r.w * 100}%`, height: '100%', left: `${-r.x / r.w * 100}%`, top: 0 }} />
    {shown && <span className="tl-mark" style={{ left: `${shown.x * 100}%`, top: `${shown.y * 100}%`, width: `${shown.width * 100}%`, height: `${shown.height * 100}%` }} />}
  </div>;
}

/** Full-screen view of the booklet page, zoomable (buttons, wheel or pinch on the iPad), opened at the marked place. */
function Zoom({ page, box, t, onClose }: { page: PageRef; box: Box; t: TlText; onClose: () => void }) {
  const r = pageRect(page);
  const [z, setZ] = useState(2);
  const view = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeBtn.current?.focus();
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  useEffect(() => { // keep the marked place in the middle when the zoom changes
    const v = view.current; if (!v) return;
    const inner = v.firstElementChild as HTMLElement | null; if (!inner) return;
    v.scrollLeft = (box.x + box.width / 2) * inner.offsetWidth - v.clientWidth / 2;
    v.scrollTop = (box.y + box.height / 2) * inner.offsetHeight - v.clientHeight / 2;
  }, [z, box]);
  const step = (d: number) => setZ(x => Math.min(5, Math.max(1, Math.round((x + d) * 2) / 2)));
  return <div className="tl-zoom" role="dialog" aria-modal="true" aria-label={t.region} data-testid="tl-zoom" onClick={ev => { if (ev.target === ev.currentTarget) onClose(); }}>
    <div className="tl-zoom-bar">
      <button type="button" onClick={() => step(-0.5)} aria-label={t.zoomOut} disabled={z <= 1}>−</button>
      <span className="tl-zoom-level" aria-live="polite">{Math.round(z * 100)} %</span>
      <button type="button" onClick={() => step(0.5)} aria-label={t.zoomIn} disabled={z >= 5}>+</button>
      <button type="button" ref={closeBtn} className="primary" onClick={onClose}>{t.closeZoom}</button>
    </div>
    <div className="tl-zoom-view" ref={view} onWheel={ev => { if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); step(ev.deltaY < 0 ? 0.5 : -0.5); } }}>
      <div className="tl-zoom-page" style={{ width: `min(${z * 100}%, ${z * 90}vh * ${r.w / r.h})`, aspectRatio: `${r.w} / ${r.h}` }}>
        <img src={page.photo.url} alt="" draggable={false} style={{ width: `${page.photo.width / r.w * 100}%`, height: '100%', left: `${-r.x / r.w * 100}%`, top: 0 }} />
        <span className="tl-mark" style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` }} />
      </div>
    </div>
  </div>;
}

/** The second reader's opinion on one row: a hint, the row stays pending. */
function SecondBadge({ c, lang }: { c: SecondCheck; lang: Lang }) {
  const u = UI_TEXT[lang];
  if (c.status === 'agree') return <span className="second agree" data-second="agree"><Icon name="check" size={16} />{u.secondAgree}</span>;
  if (c.status === 'differs') return <span className="second differs" data-second="differs">{u.secondDiffers}: {swissDate(c.ai.date) || c.ai.date || '—'} · {c.ai.product || '—'}</span>;
  return <span className="second missing" data-second="missing">{u.secondMissing}</span>;
}


