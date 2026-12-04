/*
 * The ONLY place the frontend talks to the decision engine.
 * The engine (engine/src/engine.js) is loaded unchanged from its source text, so the browser build,
 * the file:// build and the test runner all execute the identical code. No network, no storage.
 */
import engineSrc from '../../../engine/src/engine.js?raw';
import i18nSrc from '../../../engine/src/i18n.js?raw';
import rules from '../../../engine/data/rules.json';
import cantons from '../../../engine/data/cantons.json';
import products from '../../../engine/data/products.json';
import demoBooklets from '../../../engine/tests/fixtures/booklets.json';
import type {
  BookletEntry, BookletResult, Citation, CounterQuery, CounterResult, Facts, Lang, ProductHit, VaccineId,
} from './types';

function loadUmd<T>(src: string): T {
  const mod: { exports: unknown } = { exports: {} };
  // UMD wrapper: with `module` present it exports instead of touching globals.
  new Function('module', 'self', src)(mod, undefined);
  return mod.exports as T;
}

interface EngineModule { create(data: unknown): EngineApi }
interface EngineApi {
  counter(q: CounterQuery): CounterResult;
  booklet(q: { date: string; birthDate: string; canton: string; entries: BookletEntry[]; facts?: Partial<Facts> }): BookletResult;
  citation(id: string): Citation | null;
  resolveProduct(name: string): ProductHit | null;
  CASE_VACCINES: VaccineId[];
}
interface I18nModule {
  t(lang: Lang, group: string, code: string, params?: Record<string, unknown>): string;
  swissDate(s: string): string;
  languages: Lang[];
}

const Engine = loadUmd<EngineModule>(engineSrc);
const I18n = loadUmd<I18nModule>(i18nSrc);

export const engine: EngineApi = Engine.create({ rules, cantons, products });
export const CASE_VACCINES = engine.CASE_VACCINES;
export const REFERENCE_DATE = '2026-12-05';
export const REFORM_DATE = (rules as { meta: { reformDate: string } }).meta.reformDate;

/** Engine-code text (verdicts, reasons, questions, notes, calc steps) in the chosen language. */
export const t = (lang: Lang, group: string, code: string, params?: Record<string, unknown>) => I18n.t(lang, group, code, params);
export const swissDate = (s: string | null | undefined) => (s ? (/^\d{4}$/.test(s) ? s : I18n.swissDate(s)) : '');

type CantonData = { cantons: Record<string, { name: string }> };
export const CANTONS = Object.entries((cantons as unknown as CantonData).cantons)
  .map(([code, c]) => ({ code, name: c.name }))
  .sort((a, b) => a.code.localeCompare(b.code));

export interface DemoBooklet { patient: string; birthDate: string; canton: string; language: string; allergies?: string; entries: BookletEntry[] }
export const DEMO_BOOKLETS = Object.fromEntries(
  Object.entries(demoBooklets as Record<string, unknown>).filter(([k]) => !k.startsWith('_')),
) as Record<string, DemoBooklet>;

/** Product names the booklet reader knows (reading aid for manual entry only, never shown as advice). */
export const KNOWN_PRODUCT_NAMES: string[] = (products as { products: { names: string[] }[] }).products.flatMap(p => p.names);
/** Antigens per known product name (from the engine's product list), e.g. Boostrix → d, T, ap. */
export const PRODUCT_ANTIGENS: Record<string, string[]> = Object.fromEntries(
  (products as { products: { names: string[]; antigens: string[] }[] }).products.flatMap(p => p.names.map(n => [n, p.antigens])));

/**
 * Turns the pharmacist's answer to an engine question code into the fact the engine asked for.
 * Pure mapping of question code -> fact field; no clinical judgement.
 */
export function applyAnswer(facts: Facts, question: string, yes: boolean): Facts {
  const f: Facts = { ...facts, risk: { ...facts.risk }, followUp: { ...(facts.followUp || {}) } };
  if (question.startsWith('RISK_')) (f.risk as Record<string, boolean>)[question.slice(5).toLowerCase()] = yes;
  else if (question === 'IMMUNODEFICIENT') f.immunodeficient = yes;
  else if (question === 'HAS_BOOKLET') f.hasBooklet = yes;
  else if (question === 'TBE_AREA') f.staysInTbeArea = yes;
  else if (question.startsWith('FOLLOWUP_')) (f.followUp as Record<string, boolean>)[question.slice(9).toLowerCase()] = yes;
  else throw new Error(`Unknown engine question ${question}`);
  return f;
}

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

/** Runs the engine and turns any failure into a safe "could not assess" state instead of a guess. */
export function safely<T>(fn: () => T): Outcome<T> {
  try { return { ok: true, value: fn() }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
}
