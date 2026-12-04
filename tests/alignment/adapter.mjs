import assert from 'node:assert/strict';
import { adaptAssessment, adaptExtraction, toEvidenceCitation, assessV1 } from '../../integration/js-v1-adapter.mjs';
const context = { schema_version:'1.0.0', context_id:'SYNTHETIC-ALIGNMENT', assessment_date:'2026-12-05',
  age_years:{state:'known',value:70}, canton:{state:'known',value:'ZH'}, pregnancy:{state:'known',value:false},
  risk_factors:{state:'known',value:[]}, vaccination_history_status:'known', vaccinations:[] };
const native={input:{date:'2026-12-05'},results:[{vaccine:'influenza',verdict:'GIVE_COVERED',
  layers:{recommended:{value:'yes',cite:['SYN-C1']},covered:{value:'yes',cite:['SYN-C1']},
    canton:{value:'allowed',cite:['SYN-C1']},doctor:{value:'no',cite:[]}},questions:[],notes:[]}],assumptions:[]};
const a=adaptAssessment(native,context,'influenza');
for(const key of ['clinical','cantonal_permission','medical_order','doctor_required','insurance'])assert.equal(a[key].status,'unknown');
assert.equal(a.safety.decision.status,'unknown');assert.equal(a.trace.citations.length,0);
assert.equal(adaptAssessment(native,context,'influenza',{activationApproved:true}).clinical.status,'unknown');
const missing=structuredClone(context);missing.pregnancy={state:'unknown',reason:'Not entered'};
const b=adaptAssessment(native,missing,'influenza');assert(b.safety.decision.missing_information.includes('pregnancy'));
const assumptions=structuredClone(native);assumptions.assumptions=['ASSUME_NOT_PREGNANT'];
assert.equal(adaptAssessment(assumptions,context,'influenza').clinical.reason,'NATIVE_ASSUMPTIONS_NOT_APPROVED');
const conflict=structuredClone(native);conflict.results[0].layers.canton.differsFromPharmaSuisse=true;
assert.equal(adaptAssessment(conflict,context,'influenza').cantonal_permission.reason,'UNRESOLVED_SOURCE_CONFLICT');
assert.throws(()=>adaptAssessment(native,{...context,assessment_date:'2026-02-31'},'influenza'));
const extraction=adaptExtraction({extraction_id:'SYNTHETIC-X',entries:[{date:'2020',product:'SYNTHETIC token',verified:'stamp',legible:true}]});
assert.equal(extraction.entries[0].candidate.confirmation_status,'unconfirmed');
assert.equal(extraction.entries[0].candidate.administered_on.state,'unknown');
assert.equal(extraction.entries[0].requires_pharmacist_review,true);
assert.throws(()=>adaptExtraction({extraction_id:'X',statuses:[]}));
const uncertain=adaptExtraction({extraction_id:'SYN-U',entries:[{date:'2026-01-01',product:'SYNTHETIC',vaccine_category:'influenza',legible:'uncertain'}]});
assert(uncertain.entries[0].uncertain_fields.includes('administered_on'));
assert.equal(uncertain.entries[0].candidate.confirmation_status,'unconfirmed');
const evidence={citation_id:'SYN-C1',source_id:'D01',supporting_passage:'SYNTHETIC token, not clinical evidence',
 document_version:'synthetic-v1',document_date:'2026-12-02',locator:{page:1},effective_from:'2026-12-02',
 effective_until:null,verification_status:'verified'};
assert.equal(toEvidenceCitation('SYN-C1',evidence).verification_status,'unverified');
assert.equal(toEvidenceCitation('SYN-C1',{...evidence,document_date:null}),null);
const futureEvidence={...evidence,source_id:'D02',effective_from:'2027-01-01'};
assert.equal(adaptAssessment(native,context,'influenza',{evidenceById:{'SYN-C1':futureEvidence}}).trace.citations.length,0);
let called=false;const nav={counter:()=>{called=true;return native;}};
const unsafe=structuredClone(context);unsafe.vaccination_history_status='unknown';
assert.equal(assessV1(nav,unsafe,'influenza').ok,true);assert.equal(called,false);
assert.deepEqual(assessV1(nav,context,'influenza',{language:'de'}),assessV1(nav,context,'influenza',{language:'fr'}));
const vaccines=['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv'];
const coverage=Object.fromEntries(vaccines.map(v=>[v,adaptAssessment(null,context,v)]));
const failed=assessV1({counter(){throw new Error('SENSITIVE_SYNTHETIC_INPUT');}},context,'influenza');
assert(!JSON.stringify(failed).includes('SENSITIVE_SYNTHETIC_INPUT'));
console.log(JSON.stringify({coverage,assessment:a,missing:b,extraction,citation:toEvidenceCitation('SYN-C1',evidence),checks:'passed'}));
