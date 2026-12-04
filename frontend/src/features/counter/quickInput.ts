/*
 * Quick entry: turns "55, Grippe + Zoster, NE" / "55 ans, grippe et zona, VD" / "70 flu shingles ZH"
 * into the same structured fields the form sets (age, canton, vaccines, pregnant).
 * Simple keyword matching, no language model, no clinical judgement. Anything not recognised is reported, never guessed.
 */
import { CANTONS } from '../../integration/engine';
import type { VaccineId } from '../../integration/types';

export interface QuickParse {
  age: number | null;
  canton: string | null;
  vaccines: VaccineId[];
  pregnant: boolean | null;
  unknownWords: string[];
}

const VACCINE_WORDS: [RegExp, VaccineId][] = [
  [/^(grippe|influenza|flu|influenzaimpfung|grippeimpfung|influenzale)$/, 'influenza'],
  [/^(covid|covid19|covid-19|corona|sars-cov-2)$/, 'covid19'],
  [/^(fsme|tbe|zecken|zeckenimpfung|zeckenenzephalitis|tique|tiques|encéphalite|encephalite|zecche)$/, 'tbe'],
  [/^(zoster|herpes|gürtelrose|guertelrose|zona|shingles|fuoco)$/, 'zoster'],
  [/^(tetanus|tétanos|tetanos|starrkrampf|diphtherie|diphtérie|diphtheria|dt|dtp|dtpa|dtpa-ipv|ditepe|pertussis|keuchhusten|coqueluche|tdap|td|polio|difterite|tetano)$/, 'dtp'],
  [/^(pneumo|pneumokokken|pneumocoque|pneumocoques|pneumococcal|pneumococco|pneumococchi|pneumonie|pneumonia)$/, 'pneumo'],
  [/^(meningo|meningokokken|méningocoque|méningocoques|meningocoques|meningococcal|meningococco|meningitis|méningite)$/, 'meningo'],
  [/^(rsv|vrs)$/, 'rsv'],
];
/** Other-language names of cantons (the cantonal table gives one name per canton). */
const CANTON_ALIASES: Record<string, string> = {
  'zurich': 'ZH', 'zuerich': 'ZH', 'zurigo': 'ZH', 'berne': 'BE', 'berna': 'BE', 'lucerne': 'LU', 'lucerna': 'LU',
  'genf': 'GE', 'geneva': 'GE', 'geneve': 'GE', 'ginevra': 'GE', 'neuenburg': 'NE', 'neuchatel': 'NE',
  'freiburg': 'FR', 'friburgo': 'FR', 'waadt': 'VD', 'wallis': 'VS', 'vallese': 'VS', 'tessin': 'TI',
  'graubuenden': 'GR', 'grisons': 'GR', 'grigioni': 'GR', 'solothurn': 'SO', 'soleure': 'SO', 'soletta': 'SO',
  'saint-gall': 'SG', 'san gallo': 'SG', 'sankt gallen': 'SG', 'bâle-ville': 'BS', 'bale-ville': 'BS', 'basilea città': 'BS',
  'bâle-campagne': 'BL', 'bale-campagne': 'BL', 'basel-land': 'BL', 'argovie': 'AG', 'argovia': 'AG', 'thurgovie': 'TG', 'turgovia': 'TG',
  'schaffhouse': 'SH', 'sciaffusa': 'SH', 'glaris': 'GL', 'glarona': 'GL', 'zoug': 'ZG', 'zugo': 'ZG', 'schwytz': 'SZ', 'svitto': 'SZ',
  'nidwald': 'NW', 'nidvaldo': 'NW', 'obwald': 'OW', 'obvaldo': 'OW', 'appenzell rhodes-intérieures': 'AI', 'appenzell rhodes-extérieures': 'AR',
};
const PREGNANT = /^(schwanger|enceinte|pregnant|incinta|ssw)$/;
const FILLER = /^(j|jahre|jährig|jaehrig|jahr|ans|an|years|year|yo|y|anni|und|et|and|e|plus|mit|avec|with|con|kanton|canton|cantone|ja|oui|yes|frau|herr|mann|mme|m|mr|mrs|ms|patient|patientin|person|personne|impfung|impfungen|vaccin|vaccins|vaccination|vaccine|vaccines|vaccino|vaccini|booster|auffrischung|rappel|für|pour|for|per)$/;

export function parseQuick(text: string): QuickParse {
  const out: QuickParse = { age: null, canton: null, vaccines: [], pregnant: null, unknownWords: [] };
  const codes = new Set(CANTONS.map(c => c.code));
  const names = new Map([...CANTONS.map(c => [c.name.toLowerCase(), c.code] as const), ...Object.entries(CANTON_ALIASES)]);
  let rest = ` ${text} `;
  // Canton by full name first (names can contain spaces), then by two-letter code.
  for (const [name, code] of [...names].sort((a, b) => b[0].length - a[0].length)) {
    const i = rest.toLowerCase().indexOf(name);
    if (i >= 0 && !out.canton) { out.canton = code; rest = rest.slice(0, i) + ' ' + rest.slice(i + name.length); }
  }
  for (const raw of rest.split(/[\s,;+/&]+/).filter(Boolean)) {
    const up = raw.toUpperCase();
    const w = raw.toLowerCase().replace(/[.:!?()]/g, '');
    const num = /^(\d{1,3})(j|y|ans|a)?$/i.exec(w);
    if (!out.canton && raw.length === 2 && codes.has(up) && raw === up) { out.canton = up; continue; }
    if (num && out.age === null && +num[1] <= 120) { out.age = +num[1]; continue; }
    if (!w) continue;
    const v = VACCINE_WORDS.find(([re]) => re.test(w));
    if (v) { if (!out.vaccines.includes(v[1])) out.vaccines.push(v[1]); continue; }
    if (PREGNANT.test(w)) { out.pregnant = true; continue; }
    if (FILLER.test(w)) continue;
    out.unknownWords.push(raw);
  }
  return out;
}
