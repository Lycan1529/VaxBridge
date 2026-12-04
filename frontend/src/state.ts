/* In-memory consultation state. Never persisted: no localStorage, sessionStorage, cookies or logging. */
import { REFERENCE_DATE } from './integration/engine';
import type { BookletEntry, CounterQuery, Facts, VaccineId } from './integration/types';

export interface Patient {
  age: number | null;
  birthDate: string | null;
  vaccines: VaccineId[];
  facts: Facts;
  history: BookletEntry[] | null;
  historyName: string | null;
  started: number;
}

export interface ReviewEntry extends BookletEntry {
  id: number;
  reviewed: boolean;
  origin: 'reader' | 'pharmacist' | 'photo';
}

export interface BookletState {
  source: string;          // demo booklet id or 'empty'
  label: string;
  birthDate: string;
  entries: ReviewEntry[];
  photoUrl: string | null; // object URL, memory only
  photo: Blob | null;      // the uploaded image, memory only
}

export interface Settings { canton: string; date: string }

export const emptyPatient = (): Patient => ({
  age: null, birthDate: null, vaccines: [], facts: { risk: {} }, history: null, historyName: null, started: Date.now(),
});
export const emptyBooklet = (): BookletState => ({ source: 'empty', label: '', birthDate: '', entries: [], photoUrl: null, photo: null });
export const defaultSettings = (): Settings => ({ canton: 'ZH', date: REFERENCE_DATE });

/** Structured counter query, or null while age/vaccines are missing. */
export function buildQuery(p: Patient, s: Settings): CounterQuery | null {
  if ((p.age === null && !p.birthDate) || !p.vaccines.length) return null;
  const q: CounterQuery = { date: s.date, canton: s.canton, vaccines: [...p.vaccines], facts: structuredClone(p.facts) };
  if (p.birthDate) q.birthDate = p.birthDate; else q.age = p.age!;
  if (p.history) q.history = p.history;
  return q;
}
