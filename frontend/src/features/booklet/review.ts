/*
 * Booklet review: what the pharmacist must look at before entries are used.
 * These flags describe the TRANSCRIPTION (readability, confirmation, duplicates), not clinical status.
 * Product recognition uses the engine's own resolveProduct.
 */
import { engine } from '../../integration/engine';
import type { BookletEntry } from '../../integration/types';
import type { ReviewEntry } from '../../state';

export type Flag = 'confirmed' | 'rejected' | 'corrected' | 'uncertain' | 'unreadable' | 'yearOnly' | 'noDate' | 'duplicate' | 'unverified' | 'unrecognised' | 'pharmacist' | 'photo' | 'travel';

export function recognised(e: BookletEntry) { return e.legible === false ? null : engine.resolveProduct(e.product); }

/** Every entry needs the pharmacist: until it is confirmed or marked "does not count" it is not vaccination history. */
export function needsReview(e: ReviewEntry) { return e.review === 'pending'; }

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
  if (e.corrections.length) f.push('corrected');
  if (e.review === 'confirmed') f.unshift('confirmed');
  if (e.review === 'rejected') f.unshift('rejected');
  return f;
}

/** Same (known) date and same recognised product as another entry. Shown as a hint; nothing is removed automatically. */
export function isDuplicate(e: ReviewEntry, all: ReviewEntry[]) {
  const hit = recognised(e);
  if (!hit || !e.date) return false; // two undated rows are not the same vaccination
  return all.some(o => o.id !== e.id && o.date === e.date && recognised(o)?.product === hit.product);
}

let nextId = 1;
const original = (e: BookletEntry) => ({ date: e.date, product: e.product, raw: e.raw ?? '', verified: e.verified, legible: e.legible });

/** Transcribed demo booklet: every line still needs the pharmacist's review. */
export function fromReader(entries: BookletEntry[]): ReviewEntry[] {
  return entries.map(e => ({ ...e, id: nextId++, review: 'pending' as const, origin: 'reader' as const, original: original(e), corrections: [] }));
}
export function fromPhoto(entries: (BookletEntry & { photoPage?: number | null; photoY?: number | null })[]): ReviewEntry[] {
  return entries.map(e => ({ ...e, id: nextId++, review: 'pending' as const, origin: 'photo' as const, original: original(e), corrections: [] }));
}
/** Typed by the pharmacist from the booklet: they entered it themselves, so it is confirmed by them. */
export function newPharmacistEntry(e: BookletEntry, by: string, at: string): ReviewEntry {
  return { ...e, legible: true, id: nextId++, review: 'confirmed', reviewedBy: by, reviewedAt: at, origin: 'pharmacist', original: original(e), corrections: [] };
}

/** A correction keeps the value before and after it (the original reading is never overwritten). */
export function corrected(e: ReviewEntry, after: Pick<BookletEntry, 'date' | 'product' | 'verified'>, by: string, at: string): ReviewEntry {
  const before = { date: e.date, product: e.product, verified: e.verified };
  return { ...e, ...after, legible: true, review: 'confirmed', reviewedBy: by, reviewedAt: at, corrections: [...e.corrections, { at, by, before, after }] };
}
