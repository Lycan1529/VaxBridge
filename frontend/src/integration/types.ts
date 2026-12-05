/*
 * TypeScript view of the engine's native output (engine/src/engine.js).
 * These types describe the engine as it is; they do not add decisions.
 * Mapping to schemas/v1 (VaccinationAssessment etc.) is pending with the backend owner.
 */
export type Lang = 'de' | 'fr' | 'en' | 'it';
export type VaccineId = 'influenza' | 'covid19' | 'tbe' | 'zoster' | 'dtp' | 'pneumo' | 'meningo' | 'rsv';
export type Verdict = 'GIVE_COVERED' | 'GIVE_SELFPAY' | 'REFER_DOCTOR' | 'NOT_RECOMMENDED' | 'NOT_DUE' | 'NEED_INFO';
export type HistoryStatus = 'UP_TO_DATE' | 'BOOSTER_DUE' | 'CATCH_UP' | 'SERIES_IN_PROGRESS' | 'DUE' | 'NOT_ROUTINE' | 'INFO_MISSING' | 'DONE';
export type Tri = boolean | undefined;

export interface Msg { code: string; params: Record<string, unknown>; cite: string[] }

export interface Facts {
  pregnant?: Tri; immunodeficient?: Tri; hasBooklet?: Tri; staysInTbeArea?: Tri;
  travel?: Tri; postExposure?: Tri;
  followUp?: Partial<Record<VaccineId, Tri>>;
  risk: Partial<Record<'flu' | 'covid' | 'pneumo' | 'rsv_high' | 'rsv_very_high' | 'meningo', Tri>>;
}

/** One booklet line as the reader (or the pharmacist) records it. */
export interface BookletEntry {
  date: string;                 // YYYY-MM-DD or YYYY
  product: string;
  raw?: string;
  page?: string;
  verified?: 'stamp' | 'signature' | 'none' | 'patient_report' | 'copied';
  legible?: true | 'uncertain' | false;
  travel?: boolean;
  note?: string;
}

export interface Layer { value: string; cite?: string[]; [k: string]: unknown }
export interface CantonLayer extends Layer { generalConditions?: string; minAge?: number | null; note?: string | null }
export interface DoctorLayer extends Layer { reasons: Msg[] }

export interface StatusResult {
  vaccine: VaccineId; status: HistoryStatus; due: string | null;
  calc: Msg[]; notes: Msg[]; cite: string[];
}

export interface CounterItem {
  vaccine: VaccineId; verdict: Verdict; reason: string | null;
  layers: { recommended: Layer; covered: Layer; canton: CantonLayer; doctor: DoctorLayer };
  history: StatusResult | null; questions: string[]; notes: Msg[];
}

export interface CounterQuery {
  date: string; canton: string; vaccines: VaccineId[]; facts: Facts;
  age?: number; birthDate?: string; history?: BookletEntry[];
}

export interface CounterResult {
  input: { date: string; age: number; canton: string; vaccines: VaccineId[] };
  results: CounterItem[];
  together: { value: string; code: string; cite: string[] } | null;
  questions: string[]; assumptions: string[]; bookletProblems: Msg[];
}

export interface BookletResult {
  age: number; canton: string; statuses: StatusResult[]; problems: Msg[];
  otherVaccines: { date: string; product: string; antigens: string[]; travel: boolean }[];
}

export interface Citation {
  id?: string; doc: string; title: string; version?: string; url: string | null;
  section?: string; page?: number; quote?: string; date?: string; row?: string;
}

export interface ProductHit { key: string; name: string; product: { names: string[]; antigens: string[]; live?: boolean; travel?: boolean } }
