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

// The pharmacist's review, made explicit for the tests (the engine never does this itself):
// documented, fully dated entries are confirmed (an uncertain reading counts as checked and readable);
// undocumented (patient report, copied, none), year-only and unreadable entries are rejected, i.e. not counted.
function reviewed(entries) {
  return entries.map(e => {
    const documented = e.verified === undefined || e.verified === 'stamp' || e.verified === 'signature';
    const ok = documented && e.legible !== false && /^\d{4}-\d{2}-\d{2}$/.test(e.date);
    return ok ? { ...e, verified: e.verified || 'stamp', legible: true, review: 'confirmed' } : { ...e, review: 'rejected' };
  });
}
// Answers that the old engine silently assumed are now given explicitly by each test.
// (A case without any facts, like GSK's own example, stays without them.)
function answered(q) {
  if (q.history === undefined && !('facts' in q)) return q;
  const facts = { pregnant: false, immunodeficient: false, ...(q.facts || {}) };
  return { ...q, facts, history: q.history && reviewed(q.history) };
}

// ---------------- Part B: booklet statuses (5 booklets x 8 vaccines) ----------------
const expectedBooklets = {
  B1: { dtp: ['UP_TO_DATE', '2037-05-22'], tbe: ['BOOSTER_DUE', '2026-01-19'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  // B2/B3 dtp: the undocumented tetanus entry (copied / patient report) is not counted after review, so fewer than
  // three documented tetanus doses remain -> CATCH_UP (was BOOSTER_DUE while undocumented doses were counted).
  // Changed by the P0 safety correction; needs confirmation by a qualified reviewer like every expected answer.
  B2: { dtp: ['CATCH_UP', '2024-08-02'], tbe: ['DUE'], influenza: ['DUE'], covid19: ['DUE'], zoster: ['SERIES_IN_PROGRESS', '2026-12-15'], pneumo: ['DUE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  B3: { dtp: ['CATCH_UP', '2020-03-16'], tbe: ['BOOSTER_DUE', '2018-05-20'], influenza: ['DUE'], covid19: ['DUE'], zoster: ['DONE'], pneumo: ['DUE'], meningo: ['NOT_ROUTINE'], rsv: ['DUE'] },
  B4: { dtp: ['BOOSTER_DUE', '2026-09-14'], tbe: ['CATCH_UP', '2021-02-04'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['NOT_ROUTINE'], rsv: ['NOT_ROUTINE'] },
  B5: { dtp: ['UP_TO_DATE', '2029-06-04'], tbe: ['DUE'], influenza: ['NOT_ROUTINE'], covid19: ['NOT_ROUTINE'], zoster: ['NOT_ROUTINE'], pneumo: ['NOT_ROUTINE'], meningo: ['DUE', '2026-10-12'], rsv: ['NOT_ROUTINE'] }
};
// after review: rejected entries are listed as such, nothing else is flagged except wrong page / travel
const expectedProblems = {
  B1: [],
  B2: ['ENTRY_REJECTED', 'ENTRY_WRONG_PAGE'],
  B3: ['ENTRY_REJECTED', 'ENTRY_WRONG_PAGE', 'ENTRY_REJECTED', 'ENTRY_REJECTED', 'ENTRY_REJECTED'],
  B4: ['ENTRY_TRAVEL', 'ENTRY_REJECTED', 'ENTRY_REJECTED'],
  B5: []
};
const expectedNotes = {
  B2: { dtp: ['DTP_BASIC_INCOMPLETE', 'POLIO_NOT_DOCUMENTED'], pneumo: [] },
  B3: { dtp: ['DTP_BASIC_INCOMPLETE', 'POLIO_NOT_DOCUMENTED'], pneumo: ['PNEUMO_PPV23_NOT_PCV'] }
};

group = 'Booklet reader (5 booklets: statuses, due dates, flagged entries)';
for (const id of Object.keys(expectedBooklets)) {
  const b = B[id];
  const r = nav.booklet({ date: TODAY, birthDate: b.birthDate, canton: b.canton, entries: reviewed(b.entries) });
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
// The rule logic is checked on the DRAFT verdict. The verdict that is shown stays NEED_INFO until rules are
// approved by a qualified reviewer (checked separately under "Safety gates").
function verdicts(q) {
  const r = nav.counter(answered(q));
  return r.results.map(x => [x.vaccine, x.draft.verdict, x.draft.reason]);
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
    [['influenza', 'GIVE_COVERED', null], ['covid19', 'GIVE_COVERED', null], ['zoster', 'GIVE_COVERED', null], ['pneumo', 'REFER_DOCTOR', 'CANTON_NOT_ALLOWED'], ['dtp', 'REFER_DOCTOR', 'MO_CATCHUP_DTP']]], // dtp: see B2 note above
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

// ---------------- Safety gates (P0) ----------------
group = 'Safety gates (unknown stays unknown, unconfirmed never counts, no unapproved verdict)';
for (const [name, q] of counterCases) {
  const r = nav.counter(answered(q));
  check(`${name}: shown verdict held back until rules are approved`, r.results.map(x => x.verdict), r.results.map(() => 'NEED_INFO'));
  check(`${name}: no assumptions`, r.assumptions, []);
  for (const x of r.results) for (const k of ['clinical', 'cantonal_permission', 'medical_order', 'doctor_required', 'insurance'])
    check(`${name}: ${x.vaccine} ${k} unknown`, x[k].status, 'unknown');
}
const bare = nav.counter({ date: AFTER, age: 70, canton: 'ZH', vaccines: ['influenza'], facts: { hasBooklet: true } });
check('pregnancy and immunodeficiency are asked, not assumed', ['PREGNANT', 'IMMUNODEFICIENT'].every(q => bare.questions.includes(q)), true);
check('no assumption list', bare.assumptions, []);
check('31 February is rejected', (() => { try { E._util.parseDate('2026-02-31'); return 'accepted'; } catch (e) { return e.name; } })(), 'RangeError');
check('year only is not made a precise date', (() => { try { E._util.parseDate('2026'); return 'accepted'; } catch (e) { return e.name; } })(), 'RangeError');
const flu = (entry, extra = {}) => nav.counter({ date: TODAY, birthDate: '1950-01-01', canton: 'ZH', vaccines: ['influenza'], facts: { pregnant: false, immunodeficient: false, risk: {} }, history: [{ date: '2026-11-01', product: 'Fluarix Tetra', verified: 'stamp', legible: true, review: 'confirmed', ...entry }], ...extra }).results[0];
check('confirmed documented dose counts (draft not due)', flu({}).draft.verdict, 'NOT_DUE');
for (const [label, entry] of [['unconfirmed', { review: 'pending' }], ['no review field', { review: undefined }], ['patient report', { verified: 'patient_report' }],
  ['copied', { verified: 'copied' }], ['no documentation mark', { verified: undefined }], ['uncertain reading', { legible: 'uncertain' }],
  ['future date', { date: '2099-01-01' }], ['year only', { date: '2026' }], ['31 February', { date: '2026-02-31' }]]) {
  const r = flu(entry);
  check(`${label} dose does not count and leaves the status unresolved`, [r.history.status, r.draft.verdict], ['UNRESOLVED', 'NEED_INFO']);
}
check('rejected entry is kept on record but not counted', flu({ review: 'rejected' }).history.status, 'DUE');
check('unreadable entry leaves every vaccine unresolved', flu({ legible: false, product: '' }).history.status, 'UNRESOLVED');
check('booklet without birth date is not ignored', nav.counter({ date: TODAY, age: 76, canton: 'ZH', vaccines: ['influenza'], facts: { pregnant: false, immunodeficient: false, risk: {} }, history: [{ date: '2026-11-01', product: 'Fluarix Tetra', verified: 'stamp', legible: true, review: 'confirmed' }] }).results[0].history.status, 'UNRESOLVED');
for (const id of Object.keys(expectedBooklets)) {
  const r = nav.booklet({ date: TODAY, birthDate: B[id].birthDate, canton: B[id].canton, entries: B[id].entries });
  // every vaccine that an unreviewed entry may concern stays unresolved (an unreadable entry concerns all of them)
  const touched = new Set(B[id].entries.flatMap(e => {
    const hit = e.legible !== false && nav.resolveProduct(e.product);
    return hit ? hit.product.antigens.map(a => data.products.antigenToCaseVaccine[a]).filter(Boolean) : nav.CASE_VACCINES;
  }));
  check(`${id} before pharmacist review: every vaccine it touches is unresolved`, r.statuses.filter(s => touched.has(s.vaccine) && s.status !== 'UNRESOLVED').map(s => s.vaccine), []);
  check(`${id} booklet statuses are marked unapproved`, r.statuses.every(s => s.approved === false), true);
}
// approval: per-citation records are never trusted; only the recorded prototype authorisation, in explicit
// prototype mode, bound to this rule-set version and dated on/before the assessment, removes RULES_NOT_APPROVED
{
  const q = { date: AFTER, age: 70, canton: 'ZH', vaccines: ['influenza'], facts: { pregnant: false, immunodeficient: false, hasBooklet: true } };
  const used = nav.counter(q).results[0];
  check('without prototype mode the verdict stays NEED_INFO', [used.verdict, used.blockedBy.includes('RULES_NOT_APPROVED'), used.approval], ['NEED_INFO', true, null]);
  const proto = nav.counter({ ...q, mode: 'prototype' });
  check('prototype mode with the recorded authorisation: the draft becomes the verdict', [proto.results[0].verdict, proto.results[0].blockedBy], [used.draft.verdict, []]);
  check('the verdict carries who authorised it', [proto.results[0].approval.organisation, proto.results[0].approval.scope, proto.authorisation.date], ['GSK', 'prototype_testing', data.rules.prototypeAuthorisation.date]);
  check('prototype authorisation never sets qualified clinical approval', [proto.clinical_approval, nav.counter(q).clinical_approval], ['not_approved', 'not_approved']);
  check('an authorisation dated after the assessment does not apply', nav.counter({ ...q, date: '2026-12-04', mode: 'prototype' }).results[0].verdict, 'NEED_INFO');
  const variant = (mut, label) => {
    const rules = JSON.parse(JSON.stringify(data.rules)); mut(rules);
    check(`prototype authorisation ${label}: gate stays closed`, E.create({ rules, cantons: data.cantons, products: data.products }).counter({ ...q, mode: 'prototype' }).results[0].verdict, 'NEED_INFO');
  };
  variant(r => { delete r.prototypeAuthorisation; }, 'missing');
  variant(r => { r.prototypeAuthorisation.rule_set_version = '9.9.9'; }, 'for another rule-set version');
  variant(r => { r.prototypeAuthorisation.scope = 'clinical_use'; }, 'with another scope');
  variant(r => { r.prototypeAuthorisation.authorised_by = ' '; }, 'without a named authoriser');
  variant(r => { r.prototypeAuthorisation.date = '2099-01-01'; }, 'dated in the future');
  // forged per-citation records (synthetic) stay ignored, with and without registries
  const ids = [...new Set(Object.values(used.layers).flatMap(l => l.cite || []))];
  for (const [label, empty] of [['with registries', false], ['with empty source/citation registries', true]]) {
    const rules = JSON.parse(JSON.stringify(data.rules));
    delete rules.prototypeAuthorisation;
    if (empty) { rules.sources = {}; rules.citations = {}; }
    rules.approvals = Object.fromEntries(ids.map(id => [id, { reviewer: 'FORGED', role: 'anything', date: '2099-01-01' }]));
    const r = E.create({ rules, cantons: data.cantons, products: data.products }).counter({ ...q, mode: 'prototype' }).results[0];
    check(`forged per-citation approvals ${label}: verdict stays NEED_INFO`, [r.verdict, r.blockedBy.includes('RULES_NOT_APPROVED')], ['NEED_INFO', true]);
    if (empty) check('unregistered citations count as no evidence', r.blockedBy.includes('NO_EVIDENCE'), true);
  }
  // the authorisation never overrides the other gates: open questions and unconfirmed booklet entries
  const open = nav.counter({ date: AFTER, age: 70, canton: 'ZH', vaccines: ['influenza'], facts: {}, mode: 'prototype' }).results[0];
  check('prototype mode: an unanswered safety question still gives NEED_INFO', open.verdict, 'NEED_INFO');
  const pend = nav.counter({ date: AFTER, birthDate: '1950-01-01', canton: 'ZH', vaccines: ['dtp'], facts: { pregnant: false, immunodeficient: false }, mode: 'prototype',
    history: [{ date: '2020-05-01', product: 'Boostrix', verified: 'stamp', legible: true, review: 'pending' }] }).results[0];
  check('prototype mode: an unconfirmed booklet entry is never counted', [pend.verdict, pend.reason, pend.history.status], ['NEED_INFO', 'HISTORY_UNRESOLVED', 'UNRESOLVED']);
}

// use cases in prototype mode (expected answers checked against D01/D02/D03 by the team; regression guard)
{
  const none = { flu: false, covid: false, pneumo: false, rsv_high: false, rsv_very_high: false, meningo: false };
  const run = (age, f, v) => nav.counter({ date: AFTER, age, canton: 'ZH', vaccines: v, mode: 'prototype',
    facts: { pregnant: false, immunodeficient: false, hasBooklet: false, risk: { ...none }, ...f } }).results.map(x => `${x.vaccine}:${x.verdict}${x.reason ? '(' + x.reason + ')' : ''}`);
  check('GSK example 55, flu + shingles', run(55, {}, ['influenza', 'zoster']), ['influenza:GIVE_SELFPAY(OPTIONAL)', 'zoster:NOT_RECOMMENDED']);
  check('66, flu + shingles, no booklet', run(66, {}, ['influenza', 'zoster']), ['influenza:GIVE_COVERED', 'zoster:REFER_DOCTOR(MO_NO_BOOKLET)']);
  check('55 with a flu risk condition', run(55, { risk: { ...none, flu: true } }, ['influenza']), ['influenza:GIVE_COVERED']);
  check('pregnant, flu', run(30, { pregnant: true }, ['influenza']), ['influenza:REFER_DOCTOR(MO_PREGNANCY)']);
  check('immunodeficient, shingles', run(55, { immunodeficient: true }, ['zoster']), ['zoster:REFER_DOCTOR(MO_IMMUNO)']);
}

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
// every code the engine can emit has a text (scan of the engine source for msg('CODE' and the new gate/status codes)
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../src/engine.js'), 'utf8');
  const emitted = { problem: [], note: [] };
  for (const m of src.matchAll(/(?:msg|block)\([^']*'([A-Z0-9_]+)'/g)) (/^ENTRY_/.test(m[1]) ? emitted.problem : emitted.note).push(m[1]);
  const need = { problem: emitted.problem, note: emitted.note.filter(c => !/^(CALC_|MO_)/.test(c)),
    reason: ['RULES_NOT_APPROVED', 'UNRESOLVED_SOURCE_CONFLICT', 'CANTON_ENTRY_UNVERIFIED', 'NO_EVIDENCE', 'HISTORY_UNRESOLVED'],
    question: ['PREGNANT', 'IMMUNODEFICIENT'], status: ['UNRESOLVED'] };
  for (const [g, codes] of Object.entries(need)) for (const c of new Set(codes)) for (const l of I.languages) check(`i18n ${l}.${g}.${c} has a text`, typeof I.T[l][g][c], 'string');
}
// 1: every citation id used by the engine resolves to a document, section and page
const allCites = new Set();
for (const id of Object.keys(B).filter(k => !k.startsWith('_'))) {
  const r = nav.booklet({ date: TODAY, birthDate: B[id].birthDate, canton: B[id].canton, entries: reviewed(B[id].entries) });
  r.statuses.forEach(s => { s.cite.forEach(c => allCites.add(c)); s.notes.forEach(n => n.cite.forEach(c => allCites.add(c))); s.calc.forEach(n => n.cite.forEach(c => allCites.add(c))); });
}
for (const [, q] of counterCases) nav.counter(answered(q)).results.forEach(x => { Object.values(x.layers).forEach(l => (l.cite || []).forEach(c => allCites.add(c))); x.notes.forEach(n => n.cite.forEach(c => allCites.add(c))); (x.layers.doctor.reasons || []).forEach(n => n.cite.forEach(c => allCites.add(c))); });
for (const c of allCites) { const r = nav.citation(c); check(`citation ${c} resolves`, !!(r && r.doc && (r.page || r.row)), true); }

// ---------------- Report ----------------
const total = pass + fail;
console.log(failures.length ? '\nFAILURES:\n- ' + failures.join('\n- ') + '\n' : '');
for (const [g, [p, t]] of Object.entries(byGroup)) console.log(`  ${g}: ${p}/${t}`);
console.log(`Accuracy test: ${pass}/${total} checks passed (${(100 * pass / total).toFixed(1)}%)`);
process.exit(fail ? 1 : 0);
