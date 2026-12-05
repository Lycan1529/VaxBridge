import {portableSha256} from '../../integration/sha256.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createDemoRuntime,sha256} from '../../integration/js-demo-adapter.mjs';
const engineSource=`module.exports={create(){return {counter(q){return {authorisation:{scope:'prototype_testing'},assumptions:[],questions:[],results:q.vaccines.map(v=>({vaccine:v,verdict:'GIVE_COVERED',blockedBy:[],layers:{recommended:{value:'yes',cite:['C']},covered:{value:'yes',cite:['I']},canton:{value:'allowed',cite:['T']},doctor:{value:'no',cite:[],reasons:[]}},history:null,notes:[],questions:[]}))}}}}};`;
const rulesSource=JSON.stringify({meta:{version:'synthetic-v1'},prototypeAuthorisation:{scope:'prototype_testing',rule_set_version:'synthetic-v1',organisation:'SYNTHETIC',authorised_by:'Team',date:'2026-12-05'},sources:{}});
const cantonsSource='{}',productsSource='{}';
const ev=(source_id,roles,extra={})=>({source_id,dimension_roles:roles,source_sha256:'a'.repeat(64),document_title:'SYNTHETIC',document_version:'2026-month-only',publication_date:null,publication_date_raw:'2026-02',effective_from:null,effective_until:null,locator:{page:1},exact_passage:'SYNTHETIC source support',review_status:'source_supported_demo',...extra});
const evidence={citations:{C:ev('D01',['clinical']),I:ev('D02',['insurance'],{effective_from:'2027-01-01'}),T:ev('T01',['cantonal_permission'],{locator:{worksheet:'Rules',cell_range:'A1:M1'}})},aliases:{}};
const evidenceSource=JSON.stringify(evidence);
const manifest={schema:'demo-evidence-v0',rule_set_version:'synthetic-v1',source_snapshots:{D01:'a'.repeat(64),D02:'a'.repeat(64),T01:'a'.repeat(64)},sha256:{engine:await sha256(engineSource),rules:await sha256(rulesSource),cantons:await sha256(cantonsSource),products:await sha256(productsSource),evidence:await sha256(evidenceSource)}};
const config={engineSource,rulesSource,cantonsSource,productsSource,evidenceSource,manifest};
const runtime=await createDemoRuntime(config);
const query={date:'2026-12-05',birthDate:'1956-03-14',canton:'ZH',vaccines:['influenza'],facts:{pregnant:false,immunodeficient:false,risk:{}}};
let r=runtime.assess(query,{language:'en'});
assert.equal(r.envelope,'demo-v0');assert.equal(r.clinical_approval,'not_approved');assert.equal(r.results[0].clinical.status,'recommended');assert.equal(r.results[0].insurance.status,'unknown');assert.equal(r.results[0].safety.decision.status,'unknown');assert.equal(r.results[0].verdict,'NEED_INFO');
let future=runtime.assess(query,{language:'it',insuranceServiceDate:'2027-01-01'});
assert.equal(future.results[0].insurance.status,'covered');assert.equal(future.prospective,true);assert.equal(future.assessment_date,'2026-12-05');
assert.equal(runtime.assess(query,{insuranceServiceDate:'2026-12-31'}).results[0].insurance.status,'unknown');
assert.equal(runtime.assess({...query,birthDate:undefined,age:70},{insuranceServiceDate:'2027-01-01'}).results[0].insurance.status,'unknown');
assert.equal(runtime.assess(query,{mode:'production',activationApproved:true}).demo_rule_status,'pending_or_conflicting');
assert.equal(runtime.assess({...query,date:'2026-02-31'}).ok,false);
assert.equal(runtime.assess({...query,history:[{date:'2026-01-01',product:'S',review:'pending',verified:'stamp',legible:true}]}).results[0].clinical.status,'unknown');
assert.deepEqual(runtime.assess(query,{language:'de'}).results,runtime.assess(query,{language:'fr'}).results);
assert.deepEqual(runtime.assess(query,{language:'en'}).results,runtime.assess(query,{language:'it'}).results);
await assert.rejects(()=>createDemoRuntime({...config,engineSource:engineSource+' '}),/INTEGRITY/);
manifest.sha256.engine='f'.repeat(64);assert.equal(runtime.assess(query).results[0].clinical.status,'recommended');
console.log('demo adapter synthetic safety properties passed');

for(const v of ['', 'abc', 'äé漢字', 'x'.repeat(100000)])assert.equal(portableSha256(v),createHash('sha256').update(v).digest('hex'));

// A later publication cannot be made applicable by a later knowledge cutoff.
const futureEvidence=structuredClone(evidence);futureEvidence.citations.C.publication_date='2026-12-06';
const futureSource=JSON.stringify(futureEvidence),futureManifest=structuredClone(config.manifest);futureManifest.sha256.engine=await sha256(engineSource);futureManifest.knowledge_as_of='2026-12-31';futureManifest.sha256.evidence=await sha256(futureSource);
const later=await createDemoRuntime({...config,evidenceSource:futureSource,manifest:futureManifest});
assert.equal(later.assess(query).results[0].clinical.status,'unknown');
// Native assumptions quarantine history too; they cannot be repackaged as NOT_DUE.
const assumptionSource=engineSource.replace('assumptions:[]',"assumptions:['ASSUME_NOT_PREGNANT']").replace('history:null',"history:{status:'UP_TO_DATE',cite:['C'],calc:[]}");
const assumptionManifest=structuredClone(config.manifest);assumptionManifest.sha256.engine=await sha256(assumptionSource);
const assumed=await createDemoRuntime({...config,engineSource:assumptionSource,manifest:assumptionManifest});
assert.equal(assumed.assess(query).results[0].verdict,'NEED_INFO');
// Permission to run today's fictional prototype must not retime a historical clinical query.
const datedManifest=structuredClone(futureManifest);datedManifest.sha256.evidence=await sha256(evidenceSource);datedManifest.demo_execution_date='2026-12-05';
const historical=await createDemoRuntime({...config,manifest:datedManifest});
assert.equal(historical.assess({...query,date:'2026-12-04'}).results[0].clinical.status,'recommended');
