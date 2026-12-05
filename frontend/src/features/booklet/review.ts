/*
 * Booklet review: what the pharmacist must look at before entries are used.
 * These flags describe the TRANSCRIPTION (readability, confirmation, duplicates), not clinical status.
 * Product recognition uses the engine's own resolveProduct.
 *
 * Review states follow the timeline contract (integration/booklet-timeline.mjs, timeline-v0): confirmed, corrected,
 * needs review, unclear, rejected, information missing. Only confirmed and corrected entries are vaccination history.
 */
import { engine } from '../../integration/engine';
import type { BookletEntry } from '../../integration/types';
import type { Corrected, ReviewEntry, TimelineState } from '../../state';
import type { PhotoEntry } from './extract';

export type Flag = 'confirmed' | 'rejected' | 'corrected' | 'uncertain' | 'unreadable' | 'yearOnly' | 'noDate' | 'duplicate' | 'unverified' | 'unrecognised' | 'pharmacist' | 'photo' | 'travel';

export function recognised(e: BookletEntry) { return e.legible === false ? null : engine.resolveProduct(e.product); }

/** Every entry needs the pharmacist: until it is confirmed, corrected or rejected it is not vaccination history. */
export function needsReview(e: ReviewEntry) { return e.review === 'pending'; }

/** The review field older consumers read (v1 mapping): derived from the timeline state, never set on its own. */
export const reviewOf = (s: TimelineState): ReviewEntry['review'] => (s === 'confirmed' || s === 'corrected' ? 'confirmed' : s === 'rejected' ? 'rejected' : 'pending');
const fullDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
/** The state a freshly read line starts in (the same rule as the timeline contract). */
export const initialState = (e: BookletEntry): TimelineState => (!fullDate(e.date) || !e.product.trim() ? 'information_missing' : e.legible === false ? 'unclear' : 'needs_review');

/** The contract's eight vaccine groups, from the engine's antigens. Other vaccines (MMR, hepatitis, HPV …) have none. */
const GROUP: [RegExp, string][] = [[/^FLU/, 'influenza'], [/^COVID/, 'covid_19'], [/^TBE/, 'tbe'], [/^HZ/, 'herpes_zoster'],
  [/^(d|D|T|ap|aP|IPV)$/, 'dtp_polio_booster'], [/^(PCV|PPV)/, 'pneumococcal'], [/^Men/, 'meningococcal'], [/^RSV/, 'rsv']];
export function categoriesOf(product: string): string[] {
  const hit = product.trim() ? engine.resolveProduct(product) : null;
  const out = new Set<string>();
  for (const a of hit?.product.antigens ?? []) for (const [re, g] of GROUP) if (re.test(a)) out.add(g);
  return [...out];
}

export type Blocker = 'date' | 'vaccine' | 'outOfScope' | 'documentation' | 'legibility' | 'page' | 'region' | 'text';
/**
 * Why a line cannot be confirmed yet: the same evidence checks as the timeline contract (full date, known vaccine of
 * the eight groups, stamp or signature, legible, source page, region and text). Page and region apply only when the
 * booklet was photographed; a typed demo transcription has no image to point to.
 */
export function blockers(e: ReviewEntry, withImages: boolean): Blocker[] {
  const b: Blocker[] = [];
  if (!fullDate(e.date)) b.push('date');
  if (!e.product.trim()) b.push('vaccine');
  else if (!categoriesOf(e.product).length) b.push('outOfScope');
  if (e.verified !== 'stamp' && e.verified !== 'signature') b.push('documentation');
  // unreadable blocks; an uncertain reading is shown (flag, crop, confidence) and checked by the pharmacist on confirming
  if (e.legible === false) b.push('legibility');
  if (withImages) {
    if (e.photoId == null || e.photoPage == null) b.push('page');
    if (!e.box) b.push('region');
    if (!(e.raw ?? '').trim()) b.push('text');
  }
  return b;
}

export function flagsFor(e: ReviewEntry, all: ReviewEntry[]): Flag[] {
  const f: Flag[] = [];
  if (e.legible === false) f.push('unreadable');
  else if (e.legible === 'uncertain') f.push('uncertain');
  else if (!recognised(e)) f.push('unrecognised');
  if (/^\d{4}$/.test(e.date)) f.push('yearOnly');
  if (!e.date) f.push('noDate');
  if (e.verified === 'none' || e.verified === 'patient_report' || e.verified === 'copied') f.push('unverified');
  if (e.travel) f.push('travel');
  if (isDuplicate(e, all)) f.push('duplicate');
  if (e.origin === 'pharmacist') f.push('pharmacist');
  if (e.origin === 'photo') f.push('photo');
  return f;
}

/** Same (known) date and same recognised product as another entry. Shown as a hint; nothing is removed automatically. */
export function isDuplicate(e: ReviewEntry, all: ReviewEntry[]) {
  const hit = recognised(e);
  if (!hit || !e.date) return false; // two undated rows are not the same vaccination
  return all.some(o => o.id !== e.id && o.date === e.date && recognised(o)?.product === hit.product);
}

let nextId = 1;
type Source = BookletEntry & Partial<Pick<PhotoEntry, 'photoPage' | 'photoY' | 'box' | 'confidence'>>;
const original = (e: Source, photoId: number | null = null) => ({ date: e.date, product: e.product, raw: e.raw ?? '', verified: e.verified, legible: e.legible, photoId, photoPage: e.photoPage ?? null, box: e.box ?? null });
const fresh = (e: Source) => { const state = initialState(e); return { state, review: reviewOf(state), actions: [] }; };

/** Transcribed demo booklet: every line still needs the pharmacist's review. */
export function fromReader(entries: BookletEntry[]): ReviewEntry[] {
  return entries.map(e => ({ ...e, id: nextId++, ...fresh(e), origin: 'reader' as const, readBy: 'transcript' as const, original: original(e), corrections: [] }));
}
/** Lines read from one photo (device reader or Claude). The region comes with the line; nothing is confirmed. */
export function fromPhoto(entries: Source[], photoId: number | null = null, readBy: 'device' | 'claude' = 'device'): ReviewEntry[] {
  return entries.map(e => ({ ...e, id: nextId++, ...fresh(e), origin: 'photo' as const, readBy, photoId, box: e.box ?? null,
    boxBy: e.box ? (readBy === 'claude' ? 'claude' as const : 'ocr' as const) : null, confidence: e.confidence ?? null, original: original(e, photoId), corrections: [] }));
}
/** Typed by the pharmacist from the booklet. It still needs its own explicit review (and, with photos, a region). */
export function newPharmacistEntry(e: BookletEntry): ReviewEntry {
  const entry = { ...e, legible: true as const };
  return { ...entry, id: nextId++, ...fresh(entry), origin: 'pharmacist', readBy: 'pharmacist', confidence: null, box: null, photoId: null, photoPage: null, original: original(entry), corrections: [] };
}

/** One explicit review action: the state changes and the action is recorded (who, when, note). */
export function reviewed(e: ReviewEntry, state: TimelineState, by: string, at: string, notes = ''): ReviewEntry {
  const s: TimelineState = state === 'confirmed' && e.corrections.length ? 'corrected' : state;
  // confirming a readable line records it as read (the pharmacist checked it against the booklet)
  const read = (s === 'confirmed' || s === 'corrected') && e.legible !== false ? { legible: true as const } : {};
  return { ...e, ...read, state: s, review: reviewOf(s), reviewedBy: by, reviewedAt: at, notes, actions: [...e.actions, { at, by, state: s, notes }] };
}

/**
 * A correction keeps the value before and after it (the original reading is never overwritten). It sends the line
 * back to review; saving it with "confirm" records the separate "corrected" review in the same step, if nothing
 * still blocks it.
 */
export function corrected(e: ReviewEntry, after: Corrected, by: string, at: string, withImages: boolean, confirm = true, notes = ''): ReviewEntry {
  const before: Corrected = { date: e.date, product: e.product, verified: e.verified, legible: e.legible, photoId: e.photoId ?? null, photoPage: e.photoPage ?? null, box: e.box ?? null };
  const next: ReviewEntry = { ...e, ...after, ...(after.box !== undefined && after.box !== e.box ? { boxBy: 'pharmacist' as const } : {}),
    state: 'needs_review', review: 'pending', corrections: [...e.corrections, { at, by, before, after: { ...before, ...after } }] };
  return confirm && blockers(next, withImages).length === 0 ? reviewed(next, 'corrected', by, at, notes) : next;
}
