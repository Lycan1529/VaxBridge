/*
 * The take-home link. Everything the page needs travels in the link itself, after "#": browsers never send that
 * part to any server, so the laptop serves only the app and stores nothing. Only codes (vaccine, answer, dates)
 * and the questions/answers of the conversation are carried; the page rebuilds the sheet from them.
 * Decoding accepts only known values; free text (questions/answers) is shown as plain text.
 */
import { CASE_VACCINES, engine } from '../../integration/engine';
import type { Citation, Lang } from '../../integration/types';
import { buildSheet, type QA, type Sheet } from './sheet';

export const TAKE_HOME = '#mitnehmen=';
const LANGS: Lang[] = ['de', 'fr', 'en', 'it'];
const VERDICTS = ['GIVE_COVERED', 'GIVE_SELFPAY', 'REFER_DOCTOR', 'NOT_RECOMMENDED', 'NOT_DUE'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_URL = 1800; // keeps the QR code easy to scan

type Packed = { v: 1; l: Lang; d: string; c: string; r: [string, string, string | null][]; t: string | null; q: [string, string, 0 | 1][] };

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

/** Link for the QR code; questions that do not fit are left out (complete=false; they are on the printout). */
export function takeHomeLink(sheet: Sheet, qa: QA[], base = document.baseURI): { url: string; complete: boolean } {
  const items = [...sheet.possible, ...sheet.others];
  const packed: Packed = {
    v: 1, l: sheet.lang, d: sheet.date, c: sheet.canton,
    r: items.map(i => [i.vaccine, i.verdictCode, i.due]),
    t: sheet.together?.cite?.id ?? (sheet.together && sheet.possible.length >= 2 ? 'coadmin' : null),
    q: [],
  };
  const make = () => new URL(`./${TAKE_HOME}${b64(JSON.stringify(packed))}`, base).href;
  let url = make(), complete = true;
  for (const x of qa) {
    packed.q.push([x.q, x.answered ? x.a : '', x.answered ? 1 : 0]);
    const next = make();
    if (next.length > MAX_URL) { packed.q.pop(); complete = false; break; }
    url = next;
  }
  return { url, complete };
}

/** The sheet and conversation from a take-home link, or null if the link is not valid. */
export function readTakeHome(hash: string): { sheet: Sheet; qa: QA[]; lang: Lang } | null {
  if (!hash.startsWith(TAKE_HOME)) return null;
  try {
    const p = JSON.parse(unb64(hash.slice(TAKE_HOME.length))) as Packed;
    if (p?.v !== 1 || !LANGS.includes(p.l) || !DATE.test(p.d) || typeof p.c !== 'string' || !Array.isArray(p.r)) return null;
    const results = p.r
      .filter(([v, verdict, due]) => (CASE_VACCINES as string[]).includes(v) && VERDICTS.includes(verdict) && (due === null || DATE.test(due)))
      .map(([vaccine, verdict, due]) => ({ vaccine, verdict, history: due ? { due } : null }));
    let together: { value: string; code: string; cite: string[] } | null = null;
    if (typeof p.t === 'string') {
      let c: Citation | null = null;
      try { c = engine.citation(p.t); } catch { c = null; }
      if (c) together = { value: 'yes', code: 'TOGETHER_OK', cite: [p.t] };
    }
    const outcome = { ok: true, results, questions: [], authorisation: null, together } as never;
    const qa: QA[] = (Array.isArray(p.q) ? p.q : []).slice(0, 20)
      .filter(x => Array.isArray(x) && typeof x[0] === 'string')
      .map(([q, a, ok]) => ({ q: q.slice(0, 500), a: ok === 1 && typeof a === 'string' ? a.slice(0, 1500) : '', answered: ok === 1 }));
    return { sheet: buildSheet(outcome, p.l, p.d, p.c.slice(0, 2).toUpperCase()), qa, lang: p.l };
  } catch {
    return null;
  }
}
