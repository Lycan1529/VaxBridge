/** Fictional demo boundary. Executes the existing JS engine; contains no medical schedules/thresholds. */
import {portableSha256} from './sha256.mjs';
import {strictDate} from './js-v1-adapter.mjs';
const ids=['influenza','covid19','tbe','zoster','dtp','pneumo','meningo','rsv'];
const names={covid_19:'covid19',herpes_zoster:'zoster',dtp_polio_booster:'dtp',pneumococcal:'pneumo',meningococcal:'meningo'};
const clinicalSources=new Set(['D01','D05']);
const copy=v=>JSON.parse(JSON.stringify(v));
const string=v=>typeof v==='string'&&v.trim().length>0;
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const unique=a=>[...new Set(a)];
export async function sha256(text){if(!globalThis.crypto?.subtle)return portableSha256(text);return [...new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
const unknown=reason=>({status:'unknown',reason,citations:[],provenance:[]});
function ageAt(birth,on){const b=birth.split('-').map(Number),d=on.split('-').map(Number);return d[0]-b[0]-(d[1]<b[1]||(d[1]===b[1]&&d[2]<b[2])?1:0);}
function approval(rules,date){const a=rules.prototypeAuthorisation;return a&&a.scope==='prototype_testing'&&a.rule_set_version===rules.meta.version&&string(a.authorised_by)&&string(a.organisation)&&strictDate(a.date)&&a.date<=date?copy(a):null;}
function validateQuery(q){
 if(!q||!strictDate(q.date)||!string(q.canton)||!Array.isArray(q.vaccines)||!q.vaccines.length||q.vaccines.some(v=>!ids.includes(names[v]||v)))throw Error('INVALID_DEMO_INPUT');
 if(q.birthDate!==undefined&&(!strictDate(q.birthDate)||q.birthDate>q.date))throw Error('INVALID_BIRTH_DATE');
 const age=q.birthDate?ageAt(q.birthDate,q.date):q.age;
 if(!Number.isInteger(age)||age<0||age>130||(q.birthDate&&q.age!==undefined&&q.age!==null&&q.age!==age))throw Error('AGE_CONFLICT_OR_UNKNOWN');
 if(q.facts!==undefined&&(!q.facts||typeof q.facts!=='object'||Array.isArray(q.facts)))throw Error('INVALID_FACTS');
 for(const k of ['pregnant','immunodeficient','hasBooklet','staysInTbeArea','travel','postExposure','insuranceConditionsConfirmed','medicalOrderConfirmed','cantonalConditionsConfirmed'])if(q.facts?.[k]!==undefined&&typeof q.facts[k]!=='boolean')throw Error('INVALID_FACTS');
 if(q.facts?.risk&&Object.values(q.facts.risk).some(v=>typeof v!=='boolean'))throw Error('INVALID_FACTS');
 if(q.history!==undefined&&!Array.isArray(q.history))throw Error('INVALID_HISTORY');
 return age;
}
/** Initialisation is trusted build-time configuration, never patient/caller approval input. */
export async function createDemoRuntime(config){
 const manifest=copy(config.manifest);
 if(manifest.schema!=='demo-evidence-v0'||!string(manifest.rule_set_version))throw Error('INVALID_MANIFEST');
 for(const key of ['engine','rules','cantons','products','evidence'])if(!hash(manifest.sha256?.[key])||await sha256(config[key+'Source'])!==manifest.sha256[key])throw Error('BUNDLE_INTEGRITY_MISMATCH:'+key);
 const rules=JSON.parse(config.rulesSource),cantons=JSON.parse(config.cantonsSource),products=JSON.parse(config.productsSource),evidence=JSON.parse(config.evidenceSource);
 if(rules.meta.version!==manifest.rule_set_version)throw Error('RULE_SET_VERSION_MISMATCH');
 for(const record of Object.values(evidence.citations||{})){
  if(record.review_status!=='source_supported_demo'||!hash(record.source_sha256)||record.source_sha256!==manifest.source_snapshots?.[record.source_id]||!string(record.document_title)||!string(record.document_version)||!string(record.exact_passage)||!Array.isArray(record.dimension_roles))throw Error('INVALID_EVIDENCE_RECORD');
  const l=record.locator;if(!(Number.isInteger(l?.page)&&l.page>0)&&!(string(l?.worksheet)&&string(l?.cell_range)))throw Error('INVALID_LOCATOR');
  for(const key of ['publication_date','effective_from','effective_until'])if(record[key]!==null&&record[key]!==undefined&&!strictDate(record[key]))throw Error('INVALID_SOURCE_DATE_PRECISION');
 }
 const module={exports:{}};new Function('module','self',config.engineSource)(module,undefined);
 const native=module.exports.create({rules,cantons,products});
 function resolve(id,dimension,date,age,context){
  const choices=evidence.aliases?.[dimension]?.[id]||id;
  const options=(Array.isArray(choices)?choices:[choices]).map(alias=>({alias,record:evidence.citations?.[alias]})).filter(({record:r})=>r&&(r.scope?.min_age===undefined||age>=r.scope.min_age)&&(r.scope?.max_age===undefined||age<=r.scope.max_age));
  if(options.length!==1)return null;const {alias,record}=options[0];
  if(!record||!record.dimension_roles.includes(dimension))return null;
  if(dimension==='clinical'&&!clinicalSources.has(record.source_id))return null;
  if(['insurance','medical_order'].includes(dimension)&&!['D02','D03'].includes(record.source_id))return null;
  if(dimension==='cantonal_permission'&&record.source_id!=='T01')return null;
  if(record.publication_date&&record.publication_date>[manifest.knowledge_as_of||date,date].sort()[0])return null;
  if(record.effective_from&&record.effective_from>date||record.effective_until&&date>=record.effective_until)return null;
  if(['insurance','medical_order'].includes(dimension)&&(!record.effective_from||record.source_id==='D02'&&date<'2027-01-01'))return null;
  if(record.scope?.min_age!==undefined&&age<record.scope.min_age||record.scope?.max_age!==undefined&&age>record.scope.max_age)return null;
  if(Object.entries(record.scope?.requires||{}).some(([path,value])=>path.split('.').reduce((v,k)=>v?.[k],context)!==value))return null;
  if(record.unresolved_conflict||record.unsupported)return null;
  return {citation_id:alias,native_citation_id:id,...copy(record),verification_scope:'demonstration_only',clinical_approval:'not_approved'};
 }
 function decision(layer,dimension,date,age,statuses,context){
  const cite=unique(layer?.cite||[]),records=cite.map(id=>resolve(id,dimension,date,age,context));
  if(!layer||!cite.length||records.some(r=>!r))return unknown('SOURCE_SUPPORT_MISSING_OR_INAPPLICABLE');
  if(['ask','ask_followup','unknown'].includes(layer.value))return unknown('INFORMATION_MISSING');
  const status=statuses[layer.value];if(!status)return unknown('UNSUPPORTED_NATIVE_VALUE');
  return {status,value:layer.value,reason:'SOURCE_SUPPORTED_DEMO',citations:records.map(r=>r.citation_id),provenance:records};
 }
 function assess(query,options={}){
  try{
   const q=copy(query),age=validateQuery(q);q.vaccines=unique(q.vaccines.map(v=>names[v]||v));
   if(!['de','fr','en','it'].includes(options.language||'de'))throw Error('INVALID_LANGUAGE');
   const service=options.insuranceServiceDate??null;if(service!==null&&!strictDate(service))throw Error('INVALID_SERVICE_DATE');
   const executionDate=manifest.demo_execution_date||new Date().toISOString().slice(0,10);
   const auth=approval(rules,executionDate),production=options.mode==='production';
   if(options.mode!==undefined&&!['demo','production'].includes(options.mode))throw Error('INVALID_MODE');
   const seenIds=new Set(),seenDates=new Set();let historyIssue=false;
   for(const e of q.history||[]){
    if(e.review==='rejected')continue;
    if(e.review!=='confirmed'||!string(e.reviewedBy)||!string(e.reviewedAt)||!Number.isFinite(Date.parse(e.reviewedAt))||e.id===undefined||!['stamp','signature'].includes(e.verified)||e.legible!==true||!strictDate(e.date)||e.date>q.date)historyIssue=true;
    if(e.id!==undefined){if(seenIds.has(e.id))historyIssue=true;seenIds.add(e.id);}
    const hit=native.resolveProduct?.(e.product);const antigens=hit?.product?.antigens||[e.product];
    for(const a of antigens){const k=a+':'+e.date;if(seenDates.has(k))historyIssue=true;seenDates.add(k);}
   }
   const raw=production?null:native.counter({...q,mode:'prototype'});
   if(raw&&(!Array.isArray(raw.results)||raw.results.length!==q.vaccines.length||!Array.isArray(raw.assumptions)))throw Error('MALFORMED_NATIVE_RESULT');
   let insuranceRaw=null;
   if(!production&&auth&&service&&service>=q.date&&!historyIssue&&(service===q.date||q.birthDate)){
    insuranceRaw=native.counter({...q,date:service,...(q.birthDate?{age:undefined}:{}),mode:'prototype'});
   }
   const results=q.vaccines.map(v=>{
    const item=raw?.results.find(r=>r.vaccine===v),layers=item?.layers||{},local=[];
    if(!auth||production)local.push(production?'PRODUCTION_APPROVAL_REQUIRED':'DEMO_AUTHORISATION_MISSING');
    if(historyIssue)local.push('HISTORY_REQUIRES_PHARMACIST_REVIEW');
    if(raw?.assumptions?.length)local.push('NATIVE_ASSUMPTIONS_REJECTED');
    let clinical=decision(layers.recommended,'clinical',q.date,age,{yes:'recommended',no:'not_routinely_recommended',optional:'optional'},q);
    if(local.length)clinical=unknown(local[0]);
    
    let permission=decision(layers.canton,'cantonal_permission',q.date,age,{allowed:'permitted',not_allowed:'not_in_cantonal_list',not_allowed_first_dose:'first_dose_not_permitted',below_min_age:'below_pharmacy_minimum'},q);
    if(layers.canton?.differsFromPharmaSuisse)permission=unknown('UNRESOLVED_SOURCE_CONFLICT');
    if(/pharmaSuisse only|older cantonal|general/i.test(layers.canton?.confidence||''))permission=unknown('PRIMARY_CANTONAL_SUPPORT_REQUIRES_REVIEW');
    if(!auth||production)permission=unknown('DEMO_AUTHORISATION_MISSING');
    const insItem=insuranceRaw?.results?.find(r=>r.vaccine===v),serviceAge=q.birthDate&&service?ageAt(q.birthDate,service):age;
    let insurance=service?decision(insItem?.layers?.covered,'insurance',service,serviceAge,{yes:'covered',no:'not_covered_under_tested_rule'},q):unknown('INSURANCE_SERVICE_DATE_REQUIRED');
    if(service&&service!==q.date&&!q.birthDate)insurance=unknown('BIRTH_DATE_REQUIRED_FOR_SERVICE_DATE_AGE');
    if(historyIssue||!auth||production)insurance=unknown(local[0]||'DEMO_AUTHORISATION_MISSING');
    let order=service?decision(insItem?.layers?.doctor,'medical_order',service,serviceAge,{yes:'required',no:'not_required_under_tested_rule'},q):unknown('INSURANCE_SERVICE_DATE_REQUIRED');
    if(!insItem?.layers?.doctor?.cite?.length)order=unknown('NO_EXPLICIT_ORDER_EVIDENCE');
    if(historyIssue||!auth||production)order=unknown(local[0]||'DEMO_AUTHORISATION_MISSING');
    if(order.status==='required'&&q.facts?.medicalOrderConfirmed!==true)insurance=unknown('MEDICAL_ORDER_CONFIRMATION_REQUIRED');
    const doctor=unknown('NO_INDEPENDENT_PHYSICIAN_REQUIRED_RULE'),safety={schema_version:'demo-v0',decision:unknown('PHARMACIST_CONTRAINDICATION_SCREENING_REQUIRED'),escalation_reasons:[]};
    let history=null;
    if(item?.history&&!historyIssue&&auth&&!production&&!local.length){
     const sourceRecords=(item.history.cite||[]).map(id=>resolve(id,'clinical',q.date,age,q));
     const allowedCodes=new Set(evidence.calculation_codes||[]),steps=item.history.calc||[];
     const stepSources=steps.flatMap(s=>s.cite||[]).map(id=>resolve(id,'clinical',q.date,age,q));
     const complete=q.facts?.primarySeriesConfirmed?.[v]===true;
     const formula=steps.filter(s=>/NEXT|BOOSTER|DOSE[23]|CALC_DUE|CALC_RULE_/.test(s.code||''));
     if(sourceRecords.length&&sourceRecords.every(Boolean)&&stepSources.every(Boolean)&&steps.every(s=>allowedCodes.has(s.code))&&(!formula.length||complete)){history=copy(item.history);history.cite=sourceRecords.map(r=>r.citation_id);history.calc=steps.map(s=>({...copy(s),native_citation_ids:s.cite||[],cite:(s.cite||[]).map(id=>resolve(id,'clinical',q.date,age,q).citation_id)}));}
     else local.push('CALCULATION_SOURCE_OR_CONFIRMED_SERIES_REQUIRED');
    }
    for(const [dimension,d] of Object.entries({clinical,cantonal_permission:permission,insurance,medical_order:order})){d.rule_binding_id=d.status==='unknown'?null:`demo-v0/${rules.meta.version}/${v}/${dimension}/${d.citations.join('+')}`;}
    const supported=clinical.status!=='unknown';
    const verdict=history&&['UP_TO_DATE','DONE','SERIES_IN_PROGRESS'].includes(history.status)?'NOT_DUE':'NEED_INFO';
    const provenance=unique([...clinical.provenance,...permission.provenance,...insurance.provenance,...order.provenance].map(r=>r.citation_id).concat(history?.cite||[],(history?.calc||[]).flatMap(s=>s.cite||[])));
    return {vaccine:v,verdict,reason:local[0]||'PHARMACIST_REVIEW_REQUIRED',draft:{verdict,reason:'DEMO_ONLY'},blockedBy:unique(local),approval:supported?auth:null,
     demo_rule_status:supported&&!local.length?'source_supported_demo':'pending_or_conflicting',clinical_approval:'not_approved',
     clinical,cantonal_permission:permission,insurance,medical_order:order,doctor_required:doctor,safety,
     layers:{recommended:{...copy(layers.recommended||{}),value:clinical.status==='unknown'?'unknown':layers.recommended.value,cite:clinical.citations},covered:{value:insurance.value||'unknown',cite:insurance.citations},canton:{...copy(layers.canton||{}),value:permission.value||'unknown',cite:permission.citations},doctor:{value:order.value||'unknown',cite:order.citations,reasons:order.status==='unknown'?[]:copy(insItem?.layers?.doctor?.reasons||[])}},
     history,questions:unique([...(item?.questions||[]),...(!service?['INSURANCE_SERVICE_DATE']:[])]),notes:[],
     trace:{assessment_date:q.date,insurance_service_date:service,rule_set_version:rules.meta.version,engine_sha256:manifest.sha256.engine,citation_ids:provenance,steps:history?.calc||[],confirmed_history:(q.history||[]).filter(e=>e.review==='confirmed').map(e=>({entry_id:e.id??null,date:e.date,product:e.product,review:e.review})),clinical_approval:'not_approved'}};
   });
   return {ok:true,envelope:'demo-v0',usage_scope:'fictional_hackathon_only',demo_rule_status:results.some(r=>r.demo_rule_status==='source_supported_demo')?'source_supported_demo':'pending_or_conflicting',clinical_approval:'not_approved',authorisation:auth,authorisation_status:auth?'team_recorded_prototype_only':'missing',rule_set_version:rules.meta.version,engine_sha256:manifest.sha256.engine,assessment_date:q.date,insurance_service_date:service,prospective:!!service&&service>q.date,results,questions:unique(results.flatMap(r=>r.questions)),together:null};
  }catch{return {ok:false,envelope:'demo-v0',clinical_approval:'not_approved',reason:'INVALID_OR_UNSUPPORTED_DEMO_INPUT'};}
 }
 const citation=id=>{const r=evidence.citations?.[id];return r?{id,doc:r.source_id,title:r.document_title,version:r.document_version,url:r.original_url||null,section:r.section||'',page:r.locator.page,row:r.locator.cell_range,quote:r.exact_passage,verification_scope:'demonstration_only',clinical_approval:'not_approved'}:null;};
 return Object.freeze({assess,citation,identity:Object.freeze(copy(manifest.sha256))});
}
