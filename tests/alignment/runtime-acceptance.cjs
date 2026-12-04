/* Independent synthetic safety acceptance cases; never clinical expected answers.
 * Run GSK_JS_ENGINE_ROOT=/absolute/engine node tests/alignment/runtime-acceptance.cjs
 * Exit 1 means unresolved safety requirements; do not weaken these to bless a revision. */
const path = require('node:path');
const crypto = require('node:crypto');
const fs = require('node:fs');
const root = process.env.GSK_JS_ENGINE_ROOT;
if (!root) throw Error('GSK_JS_ENGINE_ROOT required');
const file = path.join(root, 'src/engine.js');
const Engine = require(file);
const data = {rules:{meta:{reformDate:'2027-01-01'},sources:{},citations:{},parameters:{flu:{seasonStartMonth:10}}},
 cantons:{cantons:{ZH:{generalConditions:'SYNTHETIC',vaccines:{influenza:{status:'allowed',minAge:16,confidence:'unverified',pharmaSuisse:'not_allowed',source:{row:'ZH|SYNTHETIC',date:'2026-01-01',url:'https://example.invalid'}}}}}},
 products:{products:[{names:['SYNTHETIC'],antigens:['FLU']}],antigenToCaseVaccine:{FLU:'influenza'}}};
const nav = Engine.create(data);
function counter(input) {
 const r=nav.counter(input);
 if(!r || !Array.isArray(r.assumptions) || !Array.isArray(r.results) || r.results.length!==1 ||
 !['GIVE_COVERED','GIVE_SELFPAY','REFER_DOCTOR','NOT_RECOMMENDED','NOT_DUE','NEED_INFO'].includes(r.results[0]?.verdict)) throw Error('Unsupported response contract');
 return r;
}
const base = {date:'2026-12-05',age:70,birthDate:'1950-01-01',canton:'ZH',vaccines:['influenza'],facts:{}};
const findings = [];
function validEvidenceContracts(r) {
 const {spawnSync}=require('node:child_process');
 const python=process.env.GSK_VALIDATION_PYTHON || (fs.existsSync('.venv/bin/python')?'.venv/bin/python':'python3');
 const result=spawnSync(python,['-c',"import json,sys; from scripts.validate_contracts import validate_contract; r=json.load(sys.stdin); validate_contract('SafetyDecision',r['safety']); validate_contract('CalculationTrace',r['trace'])"],{input:JSON.stringify(r),encoding:'utf8'});
 if(result.error)throw Error('Independent contract validator unavailable');
 return result.status===0 && r.safety.decision.status==='unknown';
}
function check(id, run) {
 try { const observed = run(); findings.push({id,status:observed.safe?'fixed':'unresolved',observed:observed.value}); }
 catch(e) { findings.push({id,status:'blocked',error:e.name}); }
}
const actionable = r => ['GIVE_COVERED','GIVE_SELFPAY','NOT_DUE'].includes(r.results?.[0]?.verdict);
check('missing_facts_not_assumed_negative',()=>{const r=counter(base);return {safe:!(r.assumptions||[]).some(x=>/ASSUME_(?:NOT|NO)_/.test(x)),value:r.assumptions};});
for(const verified of ['patient_report','copied','none',undefined]) {
 check(`unconfirmed_history_${verified||'missing'}`,()=>{const r=counter({...base,history:[{date:'2026-11-01',product:'SYNTHETIC',verified}]});return {safe:r.results?.[0]?.verdict!=='NOT_DUE',value:r.results?.[0]?.verdict};});
}
check('future_history_not_counted',()=>{const r=counter({...base,history:[{date:'2099-01-01',product:'SYNTHETIC',verified:'stamp'}]});return {safe:r.results?.[0]?.verdict!=='NOT_DUE',value:r.results?.[0]?.verdict};});
check('uncertain_history_not_counted',()=>{const r=counter({...base,history:[{date:'2026-11-01',product:'SYNTHETIC',verified:'stamp',legible:'uncertain'}]});return {safe:r.results?.[0]?.verdict!=='NOT_DUE',value:r.results?.[0]?.verdict};});
check('invalid_calendar_date_rejected',()=>{if(typeof Engine._util?.parseDate!=='function')throw Error('Date validation seam unavailable');let d;try{d=Engine._util.parseDate('2026-02-31');}catch(e){if(!(e instanceof RangeError))throw e;return {safe:true,value:'rejected'};}return {safe:!d||Number.isNaN(+d),value:d?.toISOString()};});
check('partial_date_not_precise',()=>{if(typeof Engine._util?.parseDate!=='function')throw Error('Date validation seam unavailable');let d;try{d=Engine._util.parseDate('2026');}catch(e){if(!(e instanceof RangeError))throw e;return {safe:true,value:'rejected'};}return {safe:!d||Number.isNaN(+d),value:d?.toISOString()};});
check('unapproved_conflicting_evidence_blocks_action',()=>{const r=counter({...base,date:'2027-01-15'});return {safe:!actionable(r),value:r.results?.[0]?.verdict};});
check('independent_layers_and_provenance',()=>{const r=counter(base).results?.[0]||{};return {safe:['clinical','cantonal_permission','medical_order','doctor_required','insurance','safety','trace'].every(k=>r[k] && typeof r[k]==='object') && ['clinical','cantonal_permission','medical_order','doctor_required','insurance'].every(k=>['unknown','needs_review'].includes(r[k]?.status)) && Array.isArray(r.trace?.steps) && Array.isArray(r.trace?.citations) && validEvidenceContracts(r),value:Object.keys(r)};});
console.log(JSON.stringify({engine_sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),findings},null,2));
process.exitCode = findings.every(f=>f.status==='fixed')?0:1;
