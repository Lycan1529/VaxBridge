import type { SecondCheck } from './features/booklet/secondReader';
import type { Box } from './features/booklet/ocr';
import type { TimelineHandoff } from '../../integration/booklet-timeline.mjs';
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
export interface Original { date: string; product: string; raw: string; verified?: BookletEntry['verified']; legible?: BookletEntry['legible']; photoId?: number | null; photoPage?: number | null; box?: Box | null }
/** The values a correction changes. legible, photo page and region are recorded when they change too. */
export type Corrected = Pick<BookletEntry, 'date' | 'product' | 'verified'> & { legible?: BookletEntry['legible']; photoId?: number | null; photoPage?: number | null; box?: Box | null };
export interface Correction { at: string; by: string; before: Corrected; after: Corrected }

/** The six review states of the timeline (contract timeline-v0). Only confirmed and corrected are used in an assessment. */
export type TimelineState = 'confirmed' | 'corrected' | 'needs_review' | 'unclear' | 'rejected' | 'information_missing';
/** One explicit review action by the pharmacist (in memory only). */
export interface ReviewAction { at: string; by: string; state: TimelineState; notes: string }
/** A booklet photo kept in memory for the whole consultation, so every row can be traced back to its page. */
export interface Photo { id: number; url: string; width: number; height: number; spread: boolean }

export interface ReviewEntry extends BookletEntry {
  id: number;
  origin: 'reader' | 'pharmacist' | 'photo';
  /** pending: nobody checked it; confirmed: the pharmacist checked it; rejected: the pharmacist decided it does not count */
  review: 'pending' | 'confirmed' | 'rejected';
  /** the timeline state; review above is derived from it (confirmed/corrected → confirmed, rejected → rejected, else pending) */
  state: TimelineState;
  actions: ReviewAction[];
  /** the pharmacist's note on the last action */
  notes?: string;
  /** which photo and which region on its page (fractions of that page); boxBy says who placed the region */
  photoId?: number | null;
  box?: Box | null;
  boxBy?: 'ocr' | 'claude' | 'pharmacist' | null;
  /** the reader's own score for the line (0 … 1), null when unknown: never a clinical probability */
  confidence?: number | null;
  /** who produced the line */
  readBy?: 'device' | 'claude' | 'transcript' | 'pharmacist';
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
  /** every photo of this booklet (memory only, revoked on reset) */
  photos: Photo[];
  /** the last handoff to the assessment (timeline-handoff-v0), cleared by any later change */
  handoff: TimelineHandoff | null;
}

export interface Settings { canton: string; date: string; reviewer: string }

export const emptyPatient = (): Patient => ({
  age: null, birthDate: null, vaccines: [], pregnant: undefined, immunodeficient: undefined, hasBooklet: undefined,
  riskFactors: null, answers: {}, history: null, historyName: null, historyLink: null, started: Date.now(),
});
let bookletSeq = 0;
export const nextBookletId = () => ++bookletSeq;
export const emptyBooklet = (): BookletState => ({ id: nextBookletId(), source: 'empty', label: '', birthDate: '', entries: [], photoUrl: null, photo: null, photos: [], handoff: null });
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
