/*
 * Accuracy test set.  Run:  node tests/run.js
 * Each case states the EXPECTED answer, worked out by hand from the official documents.
 * The score printed at the end is the "accuracy test result" for the pitch.
 */
'use strict';
const E = require('../src/engine.js');
const I = require('../src/i18n.js');
const data = { rules: require('../data/rules.json'), cantons: require('../data/cantons.json'), products: require('../data/products.json') };
const nav = E.create(data);
const B = require('./fixtures/booklets.json');

const TODAY = '2026-12-05';      // README reference date
const AFTER = '2027-01-15';      // after the 1 Jan 2027 pharmacy reform

let pass = 0, fail = 0, group = 'misc';
const failures = [], byGroup = {};
function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  byGroup[group] = byGroup[group] || [0, 0]; byGroup[group][1]++;
  if (ok) { pass++; byGroup[group][0]++; } else { fail++; failures.push(`${name}\n     expected ${JSON.stringify(expected)}\n     got      ${JSON.stringify(actual)}`); }
}

// ---------------- Part B: booklet statuses (5 booklets x 8 vaccines) ----------------
const expectedBooklets = {
  B1: { dtp: ['UP_TO_DATE', '2037-05-22'], tbe: ['BOOSTER_DUE', '2026-01-19'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  B2: { dtp: ['BOOSTER_DUE', '2024-08-02'], tbe: ['DUE'], influenza: ['DUE'], covid19: ['DUE'], zoster: ['SERIES_IN_PROGRESS', '2026-12-15'], pneumo: ['DUE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  B3: { dtp: ['BOOSTER_DUE', '2020-03-16'], tbe: ['BOOSTER_DUE', '2018-05-20'], influenza: ['DUE'], covid19: ['DUE'], zoster: ['DONE'], pneumo: ['DUE'], meningo: ['NOT_ROUTINE'], rsv: ['DUE'] },
  B4: { dtp: ['BOOSTER_DUE', '2026-09-14'], tbe: ['CATCH_UP', '2021-02-04'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  B5: { dtp: ['UP_TO_DATE', '2029-06-04'], tbe: ['DUE'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['DUE', '2026-10-12'], rsv: ['NOT_ROUTINE'] }
};
const expectedProblems = {
  B1: ['ENTRY_UNCERTAIN'],
  B2: ['ENTRY_UNVERIFIED', 'ENTRY_WRONG_PAGE'],
  B3: ['ENTRY_UNVERIFIED', 'ENTRY_WRONG_PAGE', 'ENTRY_UNVERIFIED', 'ENTRY_UNVERIFIED', 'ENTRY_UNVERIFIED'],
  B4: ['ENTRY_TRAVEL', 'ENTRY_ILLEGIBLE'],
  B5: []
};
const expectedNotes = {
  B2: { dtp: ['DTP_BASIC_UNVERIFIED', 'POLIO_NOT_DOCUMENTED'], pneumo: [] },
  B3: { dtp: ['DTP_BASIC_UNVERIFIED', 'POLIO_NOT_DOCUMENTED'], pneumo: ['PNEUMO_PPV23_NOT_PCV'] }
};

group = 'Booklet reader (5 booklets: statuses, due dates, flagged entries)';
for (const id of Object.keys(expectedBooklets)) {
  const b = B[id];
  const r = nav.booklet({ date: TODAY, birthDate: b.birthDate, canton: b.canton, entries: b.entries });
  for (const s of r.statuses) {
    const exp = expectedBooklets[id][s.vaccine];
    const got = exp.length === 2 ? [s.status, s.due] : [s.status];
    check(`${id} ${s.vaccine} status`, got, exp);
  }
  check(`${id} reader problems`, r.problems.map(p => p.code).sort(), expectedProblems[id].slice().sort());
  for (const [v, codes] of Object.entries(expectedNotes[id] || {})) {
    const s = r.statuses.find(x => x.vaccine === v);
    for (const c of codes) check(`${id} ${v} note ${c}`, s.notes.some(n => n.code === c), true);
  }
}

// ---------------- Counter assistant questions ----------------
function verdicts(q) {
  const r = nav.counter(q);
  return r.results.map(x => [x.vaccine, x.verdict, x.reason]);
}
const counterCases = [
  // GSK's own example: 55, flu + shingles, nothing else known -> the tool must ask, not guess
  ['GSK example asks before answering', { date: AFTER, age: 55, canton: 'ZH', vaccines: ['influenza', 'zoster'] },
    [['influenza', 'NEED_INFO', null], ['zoster', 'NEED_INFO', null]]],
  ['55 healthy: flu voluntary self-pay, shingles not recommended', { date: AFTER, age: 55, canton: 'ZH', vaccines: ['influenza', 'zoster'], facts: { immunodeficient: false, risk: { flu: false } } },
    [['influenza', 'GIVE_SELFPAY', 'OPTIONAL'], ['zoster', 'NOT_RECOMMENDED', null]]],
  ['55 with flu risk condition: flu covered', { date: AFTER, age: 55, canton: 'ZH', vaccines: ['influenza'], facts: { immunodeficient: false, risk: { flu: true } } },
    [['influenza', 'GIVE_COVERED', null]]],
  ['55 immunodeficient + shingles -> doctor', { date: AFTER, age: 55, canton: 'ZH', vaccines: ['zoster'], facts: { immunodeficient: true, hasBooklet: true } },
    [['zoster', 'REFER_DOCTOR', 'MO_IMMUNO']]],
  ['Change one fact: 66 instead of 55 -> both covered', { date: AFTER, age: 66, canton: 'ZH', vaccines: ['influenza', 'zoster'], facts: { hasBooklet: true } },
    [['influenza', 'GIVE_COVERED', null], ['zoster', 'GIVE_COVERED', null]]],
  ['Date trap: 66 on 05.12.2026 -> not yet billable in pharmacy', { date: TODAY, age: 66, canton: 'ZH', vaccines: ['influenza'], facts: {} },
    [['influenza', 'GIVE_SELFPAY', null]]],
  ['NE shingles 66 allowed (65+ only)', { date: AFTER, age: 66, canton: 'NE', vaccines: ['zoster'], facts: { hasBooklet: true } },
    [['zoster', 'GIVE_COVERED', null]]],
  ['VD shingles first dose -> doctor', { date: AFTER, age: 70, canton: 'VD', vaccines: ['zoster'], facts: { hasBooklet: true, followUp: { zoster: false } } },
    [['zoster', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED_FIRST_DOSE']]],
  ['VD shingles second dose -> pharmacy ok', { date: AFTER, age: 70, canton: 'VD', vaccines: ['zoster'], facts: { hasBooklet: true, followUp: { zoster: true } } },
    [['zoster', 'GIVE_COVERED', null]]],
  ['VD shingles unknown dose -> asks', { date: AFTER, age: 70, canton: 'VD', vaccines: ['zoster'], facts: { hasBooklet: true } },
    [['zoster', 'NEED_INFO', null]]],
  ['FR shingles not on list -> doctor', { date: AFTER, age: 70, canton: 'FR', vaccines: ['zoster'], facts: { hasBooklet: true } },
    [['zoster', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED']]],
  ['NE pneumococcal: cantonal text beats pharmaSuisse -> doctor', { date: AFTER, age: 70, canton: 'NE', vaccines: ['pneumo'], facts: { hasBooklet: true } },
    [['pneumo', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED']]],
  ['ZH pneumococcal 70 -> covered', { date: AFTER, age: 70, canton: 'ZH', vaccines: ['pneumo'], facts: { hasBooklet: true } },
    [['pneumo', 'GIVE_COVERED', null]]],
  ['RSV 78 Bern -> recommended but self-pay', { date: AFTER, age: 78, canton: 'BE', vaccines: ['rsv'], facts: {} },
    [['rsv', 'GIVE_SELFPAY', null]]],
  ['RSV 78 Aargau -> not on list', { date: AFTER, age: 78, canton: 'AG', vaccines: ['rsv'], facts: {} },
    [['rsv', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED']]],
  ['RSV 70 no high risk -> not recommended', { date: AFTER, age: 70, canton: 'ZH', vaccines: ['rsv'], facts: { risk: { rsv_high: false } } },
    [['rsv', 'NOT_RECOMMENDED', null]]],
  ['RSV 70 risk unknown -> asks', { date: AFTER, age: 70, canton: 'ZH', vaccines: ['rsv'], facts: {} },
    [['rsv', 'NEED_INFO', null]]],
  ['Pregnant -> medical order', { date: AFTER, age: 30, canton: 'ZH', vaccines: ['influenza'], facts: { pregnant: true } },
    [['influenza', 'REFER_DOCTOR', 'MO_PREGNANCY']]],
  ['No booklet + tetanus booster -> medical order', { date: AFTER, age: 40, canton: 'ZH', vaccines: ['dtp'], facts: { hasBooklet: false } },
    [['dtp', 'REFER_DOCTOR', 'MO_NO_BOOKLET']]],
  ['Under 16 -> doctor', { date: AFTER, age: 15, canton: 'ZH', vaccines: ['influenza'], facts: {} },
    [['influenza', 'REFER_DOCTOR', 'UNDER_16']]],
  ['Ticino, no stay in risk area -> TBE not recommended', { date: AFTER, age: 40, canton: 'TI', vaccines: ['tbe'], facts: { staysInTbeArea: false, hasBooklet: true } },
    [['tbe', 'NOT_RECOMMENDED', null]]],
  ['Glarus dTpa booster not on list', { date: AFTER, age: 40, canton: 'GL', vaccines: ['dtp'], facts: { hasBooklet: true } },
    [['dtp', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED']]],
  // With booklets (history) -> counter uses due dates
  ['B1 TBE booster after reform -> covered', { date: AFTER, birthDate: B.B1.birthDate, canton: 'ZH', vaccines: ['tbe'], history: B.B1.entries },
    [['tbe', 'GIVE_COVERED', null]]],
  ['B1 TBE booster on 05.12.2026 -> self-pay (reform not yet)', { date: TODAY, birthDate: B.B1.birthDate, canton: 'ZH', vaccines: ['tbe'], history: B.B1.entries },
    [['tbe', 'GIVE_SELFPAY', null]]],
  ['B1 tetanus up to date -> not due', { date: AFTER, birthDate: B.B1.birthDate, canton: 'ZH', vaccines: ['dtp'], history: B.B1.entries },
    [['dtp', 'NOT_DUE', 'UP_TO_DATE']]],
  ['B2 Neuchatel full visit', { date: AFTER, birthDate: B.B2.birthDate, canton: 'NE', vaccines: ['influenza', 'covid19', 'zoster', 'pneumo', 'dtp'], history: B.B2.entries },
    [['influenza', 'GIVE_COVERED', null], ['covid19', 'GIVE_COVERED', null], ['zoster', 'GIVE_COVERED', null], ['pneumo', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED'], ['dtp', 'GIVE_COVERED', null]]],
  ['B2 shingles dose 2 on 05.12.2026 -> not yet due', { date: TODAY, birthDate: B.B2.birthDate, canton: 'NE', vaccines: ['zoster'], history: B.B2.entries },
    [['zoster', 'NOT_DUE', 'SERIES_IN_PROGRESS']]],
  ['B3 Bern: shingles complete, PCV due despite PPV23', { date: AFTER, birthDate: B.B3.birthDate, canton: 'BE', vaccines: ['zoster', 'pneumo', 'rsv'], history: B.B3.entries },
    [['zoster', 'NOT_DUE', 'DONE'], ['pneumo', 'GIVE_COVERED', null], ['rsv', 'GIVE_SELFPAY', null]]],
  ['B4 Valais: TBE dose 3 catch-up is pharmacy-ok (not a dT/polio catch-up)', { date: AFTER, birthDate: B.B4.birthDate, canton: 'VS', vaccines: ['tbe', 'dtp'], history: B.B4.entries },
    [['tbe', 'GIVE_COVERED', null], ['dtp', 'GIVE_COVERED', null]]],
  ['B5 Vaud: MenB dose 2 due but meningococcal not on VD list', { date: AFTER, birthDate: B.B5.birthDate, canton: 'VD', vaccines: ['meningo'], history: B.B5.entries },
    [['meningo', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED']]]
];
group = 'Counter questions (incl. traps, change-one-fact, canton edge cases)';
for (const [name, q, exp] of counterCases) check(name, verdicts(q), exp);

// cantonal source quality: the tool must say when the cantonal basis is weaker and where to check
group = 'Counter questions (incl. traps, change-one-fact, canton edge cases)';
function notesOf(q, v) { return nav.counter(q).results.find(x => x.vaccine === v).notes.map(n => n.code); }
check('GL flu: older cantonal text flagged', notesOf({ date: AFTER, age: 70, canton: 'GL', vaccines: ['influenza'], facts: {} }, 'influenza').includes('CANTON_OLDER_TEXT'), true);
check('TG RSV: general cantonal text flagged', notesOf({ date: AFTER, age: 78, canton: 'TG', vaccines: ['rsv'], facts: {} }, 'rsv').includes('CANTON_GENERAL_TEXT'), true);
check('AI flu: pharmaSuisse-only flagged', notesOf({ date: AFTER, age: 70, canton: 'AI', vaccines: ['influenza'], facts: {} }, 'influenza').includes('CANTON_PS_ONLY'), true);
check('ZH flu: confirmed cantonal text, no source warning', notesOf({ date: AFTER, age: 70, canton: 'ZH', vaccines: ['influenza'], facts: {} }, 'influenza').filter(c => /^CANTON_/.test(c)), []);

// together line
const tog = nav.counter({ date: AFTER, age: 70, canton: 'ZH', vaccines: ['influenza', 'covid19', 'rsv'], facts: { risk: { rsv_high: true } } }).together;
check('Flu + COVID + RSV together allowed with RSV citation', [tog.value, tog.cite.includes('coadmin_rsv')], ['yes', true]);

// ---------------- Guardrails ----------------
// 5: identical results in every language -> codes are language-free; check every code has text in de/fr/en
group = 'Guardrails (DE/FR/EN/IT completeness, every citation resolves)';
const groups = ['verdict', 'reason', 'question', 'status', 'note', 'problem', 'calc', 'assumption'];
for (const g of groups) {
  const keys = new Set([...Object.keys(I.T.de[g]), ...Object.keys(I.T.fr[g]), ...Object.keys(I.T.en[g])]);
  for (const k of keys) for (const l of I.languages) check(`i18n ${l}.${g}.${k} exists`, typeof I.T[l][g][k], 'string');
}
// 1: every citation id used by the engine resolves to a document, section and page
const allCites = new Set();
for (const id of Object.keys(B).filter(k => !k.startsWith('_'))) {
  const r = nav.booklet({ date: TODAY, birthDate: B[id].birthDate, canton: B[id].canton, entries: B[id].entries });
  r.statuses.forEach(s => { s.cite.forEach(c => allCites.add(c)); s.notes.forEach(n => n.cite.forEach(c => allCites.add(c))); s.calc.forEach(n => n.cite.forEach(c => allCites.add(c))); });
}
for (const [, q] of counterCases) nav.counter(q).results.forEach(x => { Object.values(x.layers).forEach(l => (l.cite || []).forEach(c => allCites.add(c))); x.notes.forEach(n => n.cite.forEach(c => allCites.add(c))); (x.layers.doctor.reasons || []).forEach(n => n.cite.forEach(c => allCites.add(c))); });
for (const c of allCites) { const r = nav.citation(c); check(`citation ${c} resolves`, !!(r && r.doc && (r.page || r.row)), true); }

// ---------------- Report ----------------
const total = pass + fail;
console.log(failures.length ? '\nFAILURES:\n- ' + failures.join('\n- ') + '\n' : '');
for (const [g, [p, t]] of Object.entries(byGroup)) console.log(`  ${g}: ${p}/${t}`);
console.log(`Accuracy test: ${pass}/${total} checks passed (${(100 * pass / total).toFixed(1)}%)`);
process.exit(fail ? 1 : 0);
