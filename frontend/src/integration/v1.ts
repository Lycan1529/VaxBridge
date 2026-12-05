/*
 * The single assessment boundary of the frontend: every assessment shown on screen comes from the shared
 * v1 adapter (integration/js-v1-adapter.mjs, PR #4), never from the native engine directly.
 *
 * This file only MAPS what the pharmacist entered into the unchanged v1 PatientContext:
 * - unknown stays unknown (no default "no", no guessed birth date, date, product or signature);
 * - age comes from the age field, or is computed from a FULL birth date (a partial one leaves it unknown);
 * - a booklet entry is pharmacist_confirmed only after the pharmacist pressed "Confirm" (a stamp is not a confirmation);
 * - entries the pharmacist marked "does not count" are kept in the booklet record but are not vaccination history.
 */
import { adaptExtraction, assessV1 } from '../../../integration/js-v1-adapter.mjs';
import { ANTIGEN_TO_VACCINE, engine, nativeEngineForAdapter } from './engine';
import type { CounterItem, CounterResult, Facts, Lang, Tri, VaccineId } from './types';
import type { Uncertain, V1Assessment, V1Category, V1Context, V1Event, V1Extraction } from './v1-types';
import type { ReviewEntry } from '../state';

export const CATEGORY: Record<VaccineId, V1Category> = {
  influenza: 'influenza', covid19: 'covid_19', tbe: 'tbe', zoster: 'herpes_zoster',
  dtp: 'dtp_polio_booster', pneumo: 'pneumococcal', meningo: 'meningococcal', rsv: 'rsv',
};

export interface ContextInput {
  contextId: string;
  date: string;
  canton: string;
  age: number | null;
  birthDate: string | null;
  pregnant: Tri;
  immunodeficient: Tri;
  /** null = not yet asked; [] = pharmacist recorded "none known" */
  riskFactors: string[] | null;
  hasBooklet: Tri;
  history: ReviewEntry[] | null;
}

const known = <T,>(value: T): Uncertain<T> => ({ state: 'known', value });
const unknown = <T,>(reason: string): Uncertain<T> => ({ state: 'unknown', reason });
const FULL = /^\d{4}-\d{2}-\d{2}$/;

export function isFullDate(s: string | null | undefined): s is string {
  if (!s || !FULL.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s;
}

/** Whole years between a full birth date and the assessment date; null when either is not a full date. */
export function ageFromBirthDate(birthDate: string | null, date: string): number | null {
  if (!isFullDate(birthDate) || !isFullDate(date) || birthDate > date) return null;
  const [by, bm, bd] = birthDate.split('-').map(Number), [y, m, d] = date.split('-').map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

const tri = (v: Tri, reason: string): Uncertain<boolean> => (v === true || v === false ? known(v) : unknown(reason));

/** Case-vaccine categories of a booklet product (empty: a product outside the eight categories, e.g. MMR). */
function categoriesOf(product: string): V1Category[] | null {
  const hit = engine.resolveProduct(product);
  if (!hit) return null;
  return [...new Set(hit.product.antigens.map(a => ANTIGEN_TO_VACCINE[a]).filter(Boolean))].map(v => CATEGORY[v]);
}

/** One booklet entry -> v1 VaccinationEvents (one per category it concerns). */
export function toEvents(e: ReviewEntry): V1Event[] {
  if (e.review === 'rejected') return [];
  const confirmation_status = e.review === 'confirmed' ? 'pharmacist_confirmed' : 'unconfirmed';
  const origin = e.corrections.length ? 'pharmacist_correction' : e.origin === 'pharmacist' ? 'structured_input' : 'booklet_extraction';
  const base = { schema_version: '1.0.0' as const, confirmation_status, origin } as const;
  if (e.legible === false) {
    return [{ ...base, event_id: `entry-${e.id}`, vaccine_category: unknown('ENTRY_UNREADABLE'), administered_on: unknown('ENTRY_UNREADABLE'), product_name: unknown('ENTRY_UNREADABLE') }];
  }
  const administered_on = isFullDate(e.date) ? known(e.date) : unknown<string>(/^\d{4}$/.test(e.date) ? 'PARTIAL_DATE_YEAR_ONLY' : 'DATE_MISSING_OR_INVALID');
  const product_name = e.product.trim() ? known(e.product.trim()) : unknown<string>('PRODUCT_NOT_READ');
  const cats = categoriesOf(e.product);
  if (cats === null) return [{ ...base, event_id: `entry-${e.id}`, vaccine_category: unknown('PRODUCT_NOT_RECOGNISED'), administered_on, product_name }];
  return cats.map(c => ({ ...base, event_id: `entry-${e.id}-${c}`, vaccine_category: known(c), administered_on, product_name }));
}

/**
 * Age as v1 sees it. A full birth date gives the age; a typed age is used only without a birth date.
 * If both are given and disagree, the age is unknown: neither value silently wins (RT04).
 */
export function ageInput(i: Pick<ContextInput, 'age' | 'birthDate' | 'date'>): Uncertain<number> {
  const typed = i.age === null ? null : Number.isInteger(i.age) && i.age >= 0 && i.age <= 130 ? i.age : NaN;
  if (Number.isNaN(typed)) return unknown<number>('AGE_INVALID');
  const fromBirth = ageFromBirthDate(i.birthDate, i.date);
  if (i.birthDate && fromBirth === null) return unknown<number>('BIRTH_DATE_INCOMPLETE_OR_AFTER_ASSESSMENT');
  if (fromBirth !== null && typed !== null && typed !== fromBirth) return unknown<number>('AGE_CONFLICTS_WITH_BIRTH_DATE');
  return fromBirth !== null ? known(fromBirth) : typed !== null ? known(typed) : unknown<number>('NOT_ENTERED');
}

export function buildContext(i: ContextInput): V1Context {
  const age_years = ageInput(i);
  const risk_factors: Uncertain<string[]> = i.immunodeficient === undefined || i.riskFactors === null
    ? unknown('NOT_ASKED')
    : known([...new Set([...i.riskFactors, ...(i.immunodeficient ? ['immunodeficiency'] : [])])].sort());
  const history = i.history ?? [];
  const vaccination_history_status = i.hasBooklet === false && !history.length ? 'missing'
    : history.length && history.every(e => e.review !== 'pending') ? 'known' : 'unknown';
  return {
    schema_version: '1.0.0', context_id: i.contextId, assessment_date: i.date,
    age_years, canton: i.canton ? known(i.canton) : unknown('NOT_ENTERED'),
    pregnancy: tri(i.pregnant, 'NOT_ASKED'), risk_factors, vaccination_history_status,
    vaccinations: history.flatMap(toEvents),
  };
}

export type V1Result = { vaccine: VaccineId; ok: true; assessment: V1Assessment } | { vaccine: VaccineId; ok: false; code: string };

/**
 * Assess each selected vaccine through the shared adapter. The adapter accepts 'de' or 'fr'; its data is the
 * same in every language (the EN and IT screens translate the same codes), so EN/IT pass 'de'.
 */
export function assess(i: ContextInput, vaccines: VaccineId[], lang: Lang): V1Result[] {
  const context = buildContext(i);
  return vaccines.map(vaccine => {
    const r = assessV1(nativeEngineForAdapter, context, CATEGORY[vaccine], { language: lang === 'fr' ? 'fr' : 'de', evidenceById: {} }) as
      { ok: true; assessment: V1Assessment } | { ok: false; error: { code: string } };
    return r.ok ? { vaccine, ok: true as const, assessment: r.assessment } : { vaccine, ok: false as const, code: r.error.code };
  });
}

/** The v1 extraction record of the booklet (every candidate unconfirmed, as the contract requires). */
export function extractionRecord(extractionId: string, entries: ReviewEntry[]): V1Extraction {
  return adaptExtraction({
    extraction_id: extractionId,
    entries: entries.map(e => {
      const cats = e.legible === false ? null : categoriesOf(e.product);
      return { vaccine_category: cats && cats.length === 1 ? cats[0] : null, date: e.date || null, product: e.product || null,
        legible: e.legible === true ? true : e.legible === false ? false : 'uncertain' };
    }),
  }) as V1Extraction;
}

// ---------------------------------------------------------------------------------------------------------
// Prototype answers. The team recorded a prototype-testing authorisation from GSK (engine/data/rules.json,
// prototypeAuthorisation). In prototype mode the native engine may then turn its rule result into an answer;
// every other gate still holds (open questions, unconfirmed booklet entries, unknown age, source conflicts).
// The shared v1 adapter above is unchanged and still returns its contract output.
// ---------------------------------------------------------------------------------------------------------
export interface Approval { authorised_by: string; organisation: string; date: string; scope: string; rule_set_version: string; basis: string }
export type ProtoItem = CounterItem & { approval: Approval | null; blockedBy: string[]; draft: { verdict: string; reason: string | null } };
export type ProtoOutcome =
  | { ok: true; results: ProtoItem[]; questions: string[]; authorisation: Approval | null; together: CounterResult['together'] }
  | { ok: false; reason: string };

const RISK_KEY: Record<string, keyof Facts['risk']> = {
  risk_flu: 'flu', risk_covid: 'covid', risk_pneumo: 'pneumo', risk_rsv_high: 'rsv_high', risk_rsv_very_high: 'rsv_very_high', risk_meningo: 'meningo',
};

/** Native engine facts from the form; an unanswered question stays undefined (the engine then asks it). */
export function factsFor(i: ContextInput, answers: Record<string, boolean>): Facts {
  const risk: Facts['risk'] = {};
  if (i.riskFactors !== null) for (const [ui, k] of Object.entries(RISK_KEY)) risk[k] = i.riskFactors.includes(ui);
  const f: Facts = { pregnant: i.pregnant, immunodeficient: i.immunodeficient, hasBooklet: i.hasBooklet, risk, followUp: {} };
  for (const [q, yes] of Object.entries(answers)) {
    if (q.startsWith('RISK_')) (f.risk as Record<string, boolean>)[q.slice(5).toLowerCase()] = yes;
    else if (q === 'TBE_AREA') f.staysInTbeArea = yes;
    else if (q.startsWith('FOLLOWUP_')) (f.followUp as Record<string, boolean>)[q.slice(9).toLowerCase()] = yes;
  }
  return f;
}

export function prototypeAssess(i: ContextInput, answers: Record<string, boolean>, vaccines: VaccineId[]): ProtoOutcome {
  const age = ageInput(i);
  if (age.state !== 'known') return { ok: false, reason: age.reason };
  const birthDate = i.birthDate && ageFromBirthDate(i.birthDate, i.date) !== null ? i.birthDate : undefined;
  try {
    const r = (nativeEngineForAdapter as { counter(q: unknown): CounterResult & { authorisation: Approval | null; results: ProtoItem[] } }).counter({
      date: i.date, canton: i.canton, vaccines, mode: 'prototype',
      ...(birthDate ? { birthDate } : { age: age.value }),
      facts: factsFor(i, answers),
      ...(i.history && i.history.length ? { history: i.history } : {}),
    });
    return { ok: true, results: r.results, questions: r.questions, authorisation: r.authorisation, together: r.together };
  } catch {
    return { ok: false, reason: 'ASSESSMENT_FAILED' };
  }
}
