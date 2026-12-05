import type { AiEntry, SecondCheck } from './features/booklet/secondReader';
/* In-memory consultation state. Never persisted: no localStorage, sessionStorage, cookies or logging. */
import { REFERENCE_DATE } from './integration/engine';
import type { BookletEntry, Tri, VaccineId } from './integration/types';
import type { ContextInput } from './integration/v1';

export interface Patient {
  age: number | null;
  birthDate: string | null;
  vaccines: VaccineId[];
  pregnant: Tri;
  immunodeficient: Tri;
  hasBooklet: Tri;
  /** null = not asked yet; [] = "none known" recorded by the pharmacist */
  riskFactors: string[] | null;
  /** answers to the engine's follow-up questions (FOLLOWUP_x, TBE_AREA, RISK_x): question code -> yes/no */
  answers: Record<string, boolean>;
  history: ReviewEntry[] | null;
  historyName: string | null;
  /** id of the booklet the history was handed over from: the counter then always reads that booklet's CURRENT
   *  entries, so a later correction, rejection or deletion is never left behind as a stale copy */
  historyLink: number | null;
  started: number;
}

/** What the reader or photo produced, kept unchanged next to any correction. */
export interface Original { date: string; product: string; raw: string; verified?: BookletEntry['verified']; legible?: BookletEntry['legible'] }
export interface Correction { at: string; by: string; before: Pick<BookletEntry, 'date' | 'product' | 'verified'>; after: Pick<BookletEntry, 'date' | 'product' | 'verified'> }

export interface ReviewEntry extends BookletEntry {
  id: number;
  origin: 'reader' | 'pharmacist' | 'photo';
  /** pending: nobody checked it; confirmed: the pharmacist checked it; rejected: the pharmacist decided it does not count */
  review: 'pending' | 'confirmed' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  original: Original;
  corrections: Correction[];
  /** where it was read: photo page (0, 1 …) and line position (0 top … 1 bottom); null when typed */
  photoPage?: number | null;
  photoY?: number | null;
  /** second reader (Claude) result for a photo row: a hint for the pharmacist, never a confirmation */
  second?: SecondCheck;
}

export interface BookletState {
  /** new for every loaded booklet / new consultation; late results for an older id are discarded */
  id: number;
  source: string;          // demo booklet id or 'empty'
  label: string;
  birthDate: string;
  entries: ReviewEntry[];
  photoUrl: string | null; // object URL, memory only
  photo: Blob | null;      // the uploaded image, memory only
  /** lines only the second reader found (not added as rows) */
  secondExtra?: AiEntry[];
}

export interface Settings { canton: string; date: string; reviewer: string; /** pharmacist switched on the Claude second reader */ secondReader?: boolean }

export const emptyPatient = (): Patient => ({
  age: null, birthDate: null, vaccines: [], pregnant: undefined, immunodeficient: undefined, hasBooklet: undefined,
  riskFactors: null, answers: {}, history: null, historyName: null, historyLink: null, started: Date.now(),
});
let bookletSeq = 0;
export const nextBookletId = () => ++bookletSeq;
export const emptyBooklet = (): BookletState => ({ id: nextBookletId(), source: 'empty', label: '', birthDate: '', entries: [], photoUrl: null, photo: null });
export const defaultSettings = (): Settings => ({ canton: 'ZH', date: REFERENCE_DATE, reviewer: '' });

/**
 * The patient as the counter sees it: a handed-over history is read live from the booklet it came from.
 * If that booklet was replaced or emptied, the history is gone and whether a booklet exists is unknown again.
 */
export function withLinkedHistory(p: Patient, b: BookletState): Patient {
  if (p.historyLink === null) return p;
  if (b.id !== p.historyLink || b.entries.length === 0) return { ...p, history: null, historyName: null, historyLink: null, birthDate: null, hasBooklet: undefined };
  return { ...p, history: b.entries, birthDate: b.birthDate || null };
}

export function contextInput(p: Patient, s: Settings): ContextInput {
  return {
    contextId: `consultation-${p.started}`, date: s.date, canton: s.canton, age: p.age, birthDate: p.birthDate,
    pregnant: p.pregnant, immunodeficient: p.immunodeficient, riskFactors: p.riskFactors, hasBooklet: p.hasBooklet, history: p.history,
  };
}
