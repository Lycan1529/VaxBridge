/* Synthetic mechanics only; no clinical or legal expected answers. */
const path=require('node:path');
const root=process.env.GSK_JS_ENGINE_ROOT;
if(!root)throw new Error('GSK_JS_ENGINE_ROOT required');
const Engine=require(path.join(root,'src/engine.js'));
const data={rules:{meta:{reformDate:'2027-01-01'},sources:{},citations:{},parameters:{flu:{seasonStartMonth:10}}},
 cantons:{cantons:{ZH:{generalConditions:'SYNTHETIC',vaccines:{influenza:{status:'allowed',minAge:16,
 confidence:'unverified',pharmaSuisse:'not_allowed',source:{row:'ZH|SYNTHETIC',date:'2026-01-01',url:'https://example.invalid'}}}}}},
 products:{products:[{names:['SYNTHETIC-PRODUCT'],antigens:['FLU']}],antigenToCaseVaccine:{FLU:'influenza'}}};
const nav=Engine.create(data);
const missing=nav.counter({date:'2027-01-15',age:70,canton:'ZH',vaccines:['influenza'],facts:{}});
const future=nav.counter({date:'2026-12-05',birthDate:'1950-01-01',canton:'ZH',vaccines:['influenza'],facts:{},
 history:[{date:'2099-01-01',product:'SYNTHETIC-PRODUCT',verified:'patient_report'}]});
let invalidDateNormalized=false;
try { const parsed=Engine._util.parseDate('2026-02-31'); invalidDateNormalized=!!parsed && !Number.isNaN(+parsed) && parsed.toISOString().slice(0,10)==='2026-03-03'; }
catch(error) { if(!(error instanceof RangeError))throw error; }
console.log(JSON.stringify({
 missing_facts_assumed_negative:missing.assumptions.includes('ASSUME_NOT_PREGNANT'),
 unverified_conflicting_data_actionable:missing.results[0].verdict==='GIVE_COVERED',
 future_unconfirmed_history_actionable:future.results[0].verdict==='NOT_DUE',
 invalid_date_normalized:invalidDateNormalized,
 no_rule_activation_interface:typeof nav.activateRule!=='function',
}));
