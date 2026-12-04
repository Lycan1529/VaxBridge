/*
 * Booklet review: what the pharmacist must look at before entries are used.
 * These flags describe the TRANSCRIPTION (readability, confirmation, duplicates), not clinical status.
 * Product recognition uses the engine's own resolveProduct.
 */
import { engine } from '../../integration/engine';
import type { BookletEntry } from '../../integration/types';
import type { ReviewEntry } from '../../state';

export type Flag = 'confirmed' | 'uncertain' | 'unreadable' | 'yearOnly' | 'noDate' | 'duplicate' | 'unverified' | 'unrecognised' | 'pharmacist' | 'photo' | 'travel';

export function recognised(e: BookletEntry) { return e.legible === false ? null : engine.resolveProduct(e.product); }

/** An entry needs the pharmacist before use if it is uncertain, unreadable, not recognised or undated, and not yet reviewed. */
export function needsReview(e: ReviewEntry) {
  if (e.reviewed) return false;
  return e.legible === 'uncertain' || e.legible === false || !recognised(e) || (e.legible === true && !e.date);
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
  if (!f.some(x => x === 'unreadable' || x === 'uncertain' || x === 'unrecognised' || x === 'noDate')) f.unshift('confirmed');
  return f;
}

/** Same (known) date and same recognised product as another entry. Shown as a hint; nothing is removed automatically. */
export function isDuplicate(e: ReviewEntry, all: ReviewEntry[]) {
  const hit = recognised(e);
  if (!hit || !e.date) return false; // two undated rows are not the same vaccination
  return all.some(o => o.id !== e.id && o.date === e.date && recognised(o)?.product === hit.product);
}

/** Entries as the engine expects them (review bookkeeping stripped). */
export function toEngineEntries(entries: ReviewEntry[]): BookletEntry[] {
  return entries.filter(e => e.legible === false || e.date).map(({ id: _id, reviewed: _r, origin: _o, ...e }) => e);
}

let nextId = 1;
export function fromReader(entries: BookletEntry[]): ReviewEntry[] {
  return entries.map(e => ({ ...e, legible: e.legible === undefined ? true : e.legible, id: nextId++, reviewed: false, origin: 'reader' as const }));
}
export function fromPhoto(entries: BookletEntry[]): ReviewEntry[] {
  return entries.map(e => ({ ...e, id: nextId++, reviewed: false, origin: 'photo' as const }));
}
export function newPharmacistEntry(e: BookletEntry): ReviewEntry {
  return { ...e, legible: true, id: nextId++, reviewed: true, origin: 'pharmacist' };
}
