/*
 * The patient sheet as data: the same content is shown in the patient window, printed, sent to Claude as the only
 * basis for answers, and summarised in the QR code. Everything medical here comes from the rules (with sources)
 * or word for word from Infovac; the rest is plain-language wording of those facts.
 */
import { engine, swissDate, t } from '../../integration/engine';
import type { Citation, Lang } from '../../integration/types';
import type { ProtoItem, ProtoOutcome } from '../../integration/v1';
import { PATIENT_VERDICT } from '../../i18n/ui';
import { INFOVAC_PAGES, isInfoLang, PATIENT_INFO, type InfoPage } from './patientInfo';
import { PATIENT_TEXT } from './patientText';

export interface Line { text: string; cite?: Citation | null }
export interface SheetItem {
  vaccine: string; name: string; possible: boolean; verdict: string;
  cost: 'covered' | 'self' | null; timing: Line[]; info: InfoPage[]; links: string[];
}
export interface Sheet { lang: Lang; date: string; canton: string; possible: SheetItem[]; others: SheetItem[]; together: Line | null }
export interface QA { q: string; a: string; answered: boolean }

const POSSIBLE = new Set(['GIVE_COVERED', 'GIVE_SELFPAY']);
const cite = (id: string) => { try { return engine.citation(id) as Citation | null; } catch { return null; } };

function timing(r: ProtoItem, lang: Lang, date: string): Line[] {
  const p = PATIENT_TEXT[lang];
  const month = +date.slice(5, 7);
  const season = month >= 9 || month <= 2 ? p.seasonNow : p.seasonSoon;
  const out: Line[] = [];
  if (r.vaccine === 'influenza') out.push({ text: `${p.fluTiming} ${season}`, cite: cite('flu_cov_65') });
  if (r.vaccine === 'covid19') out.push({ text: `${p.covidTiming} ${season}`, cite: cite('covid_rec_65') });
  if (r.vaccine === 'tbe') out.push({ text: p.tbeTiming, cite: cite('tbe_schedule') });
  if (r.history?.due) out.push({ text: `${r.history.due < date ? p.overdueSince : p.dueFrom} ${swissDate(r.history.due)}.` });
  return out;
}

export function buildSheet(results: Extract<ProtoOutcome, { ok: true }>, lang: Lang, date: string, canton: string): Sheet {
  const items: SheetItem[] = results.results.map(r => ({
    vaccine: r.vaccine,
    name: t(lang, 'vaccine', r.vaccine),
    possible: POSSIBLE.has(r.verdict),
    verdict: r.verdict === 'NEED_INFO' ? '' : PATIENT_VERDICT[lang][r.verdict],
    cost: r.verdict === 'GIVE_COVERED' ? 'covered' : r.verdict === 'GIVE_SELFPAY' ? 'self' : null,
    timing: POSSIBLE.has(r.verdict) ? timing(r, lang, date) : [],
    info: isInfoLang(lang) ? (PATIENT_INFO?.vaccines[r.vaccine] ?? []).map(x => x[lang]).filter((x): x is InfoPage => !!x) : [],
    links: (INFOVAC_PAGES[r.vaccine] ?? []).map(l => isInfoLang(lang) ? l[lang] : l.de),
  }));
  const possible = items.filter(i => i.possible);
  const p = PATIENT_TEXT[lang];
  const together = possible.length >= 2 && results.together?.value === 'yes'
    ? { text: p.togetherYes, cite: cite(results.together.cite[0]) }
    : possible.length === 1 ? { text: p.togetherOne } : null;
  return { lang, date, canton, possible, others: items.filter(i => !i.possible), together };
}

export const citeText = (c: Citation | null | undefined) =>
  c ? `${c.title}${c.version ? ` (${c.version})` : ''}${c.section ? `, ${c.section}` : ''}${c.page ? `, p. ${c.page}` : ''}` : '';

/** The sheet as plain text: the ONLY basis Claude may answer from. */
export function sheetText(s: Sheet): string {
  const p = PATIENT_TEXT[s.lang];
  const L: string[] = [`${p.windowTitle} (${swissDate(s.date)}, canton ${s.canton})`, p.intro, p.noAdvice, '', `## ${p.possibleTitle}`];
  if (!s.possible.length) L.push(p.noneTitle);
  for (const i of s.possible) {
    L.push(`### ${i.name}`, i.verdict, i.cost === 'covered' ? p.costCovered : p.costSelf);
    for (const tl of i.timing) L.push(`${tl.text}${tl.cite ? ` [${p.source}: ${citeText(tl.cite)}]` : ''}`);
    for (const page of i.info) {
      if (page.disease.length) L.push(`${p.benefitsTitle}:`, ...page.disease.map(x => x.text));
      if (page.sideEffects.length) L.push(`${p.downsidesTitle}:`, ...page.sideEffects.map(x => x.text));
    }
  }
  if (s.together) L.push('', `## ${p.togetherTitle}`, `${s.together.text}${s.together.cite ? ` [${p.source}: ${citeText(s.together.cite)}]` : ''}`);
  if (s.others.length) L.push('', `## ${p.otherTitle}`, ...s.others.map(i => `${i.name}: ${i.verdict}`));
  L.push('', `## ${p.glossaryTitle}`, ...p.glossary.map(([w, d]) => `${w}: ${d}`));
  return L.join('\n');
}

/** Short summary for the QR code (plain text, no address, nothing stored anywhere). */
export function qrText(s: Sheet, qa: QA[], max = 1100): { text: string; complete: boolean } {
  const p = PATIENT_TEXT[s.lang];
  const head = [`${p.windowTitle} – ${swissDate(s.date)}`, ''];
  for (const i of s.possible) head.push(`• ${i.name}: ${i.verdict}`, ...i.timing.map(x => `  ${x.text}`));
  if (!s.possible.length) head.push(p.noneTitle);
  if (s.together && s.possible.length >= 2) head.push('', s.together.text);
  head.push('', p.noAdvice);
  let text = head.join('\n');
  let complete = true;
  for (const x of qa) {
    const add = `\n\n${p.you}: ${x.q}\n${p.answer}: ${x.answered ? x.a : p.refusal}`;
    if (text.length + add.length > max) { complete = false; break; }
    text += add;
  }
  return { text, complete };
}
