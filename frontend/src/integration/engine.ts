/*
 * The ONLY place the frontend loads the decision engine.
 * Decisions never go from here to the screen: the native engine is handed only to the shared v1 adapter
 * (see v1.ts). The UI may use the lookups below (product names, citations, texts), which decide nothing.
 * The engine (engine/src/engine.js) is loaded unchanged from its source text, so the browser build,
 * the file:// build and the test runner all execute the identical code. No network, no storage.
 */
import engineSrc from '../../../engine/src/engine.js?raw';
import i18nSrc from '../../../engine/src/i18n.js?raw';
import rules from '../../../engine/data/rules.json';
import cantons from '../../../engine/data/cantons.json';
import products from '../../../engine/data/products.json';
import demoBooklets from '../../../engine/tests/fixtures/booklets.json';
import type { BookletEntry, Citation, Lang, ProductHit, VaccineId } from './types';

function loadUmd<T>(src: string): T {
  const mod: { exports: unknown } = { exports: {} };
  // UMD wrapper: with `module` present it exports instead of touching globals.
  new Function('module', 'self', src)(mod, undefined);
  return mod.exports as T;
}

interface EngineModule { create(data: unknown): Lookups & { counter: unknown; booklet: unknown } }
interface Lookups {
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

const native = Engine.create({ rules, cantons, products });
/** For v1.ts only: the shared adapter is the single assessment boundary (privacy/boundary test enforces this). */
export const nativeEngineForAdapter: unknown = native;
/** Lookups without decisions. */
export const engine: Lookups = { citation: id => native.citation(id), resolveProduct: n => native.resolveProduct(n), CASE_VACCINES: native.CASE_VACCINES };
export const CASE_VACCINES = engine.CASE_VACCINES;
/** Antigen -> case vaccine (from the product list), e.g. T -> dtp. */
export const ANTIGEN_TO_VACCINE = (products as unknown as { antigenToCaseVaccine: Record<string, VaccineId> }).antigenToCaseVaccine;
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

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

/** Runs the engine and turns any failure into a safe "could not assess" state instead of a guess. */
export function safely<T>(fn: () => T): Outcome<T> {
  try { return { ok: true, value: fn() }; }
  catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
}
