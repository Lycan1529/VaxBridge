/**
 * Contract quarantine for the proposed sole JS runtime.
 * No clinical thresholds, dose schedules or insurance rules live here.
 * Native decisions remain UNKNOWN until runtime safety equivalence, branch-level
 * rule IDs, evidence dates/integrity and qualified approvals are implemented.
 * A caller-supplied `verified` or `activationApproved` flag cannot bypass this.
 */
const categories = ['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv'];
const nativeIds = ['influenza','covid19','tbe','zoster','dtp','pneumo','meningo','rsv'];
const cantons = new Set('AG AI AR BE BL BS FR GE GL GR JU LU NE NW OW SG SH SO SZ TG TI UR VD VS ZG ZH'.split(' '));
const sources = new Set(['D01','D02','D03','D04','D05','T01']);
const text = value => typeof value === 'string' && value.trim().length > 0;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function keys(value, allowed) { return object(value) && Object.keys(value).every(k => allowed.includes(k)); }
export function strictDate(value) {
  if (typeof value !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) || value.slice(0,4)==='0000') return false;
  const stamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0,10) === value;
}
function uncertain(value, check) {
  if (!object(value)) return false;
  if (value.state==='known') return keys(value,['state','value']) && 'value' in value && check(value.value);
  return keys(value,['state','reason']) && ['unknown','missing','contradictory'].includes(value.state) && text(value.reason);
}
function validEvent(e) {
  return keys(e,['schema_version','event_id','vaccine_category','administered_on','product_name','confirmation_status','origin']) &&
    e.schema_version==='1.0.0' && text(e.event_id) && uncertain(e.vaccine_category,v=>categories.includes(v)) &&
    uncertain(e.administered_on,strictDate) && uncertain(e.product_name,text) &&
    ['unconfirmed','pharmacist_confirmed'].includes(e.confirmation_status) &&
    ['structured_input','booklet_extraction','pharmacist_correction'].includes(e.origin);
}
export function validateContext(c) {
  if (!(keys(c,['schema_version','context_id','assessment_date','age_years','canton','pregnancy','risk_factors','vaccination_history_status','vaccinations']) &&
    c.schema_version==='1.0.0' && text(c.context_id) && strictDate(c.assessment_date) &&
    uncertain(c.age_years,v=>Number.isInteger(v)&&v>=0&&v<=130) && uncertain(c.canton,v=>cantons.has(v)) &&
    uncertain(c.pregnancy,v=>typeof v==='boolean') && uncertain(c.risk_factors,v=>Array.isArray(v)&&v.every(text)&&new Set(v).size===v.length) &&
    ['known','unknown','missing','contradictory'].includes(c.vaccination_history_status) && Array.isArray(c.vaccinations) && c.vaccinations.every(validEvent))) {
    throw new Error('INVALID_V1_CONTEXT');
  }
}
function gaps(c) {
  const missing=['age_years','canton','pregnancy','risk_factors'].filter(k=>c[k].state!=='known');
  if(c.vaccination_history_status!=='known')missing.push('vaccination_history_status');
  const ids=new Set(), dates=new Set();
  for(const e of c.vaccinations){
    if(e.confirmation_status!=='pharmacist_confirmed')missing.push('vaccinations.confirmation_status');
    if(ids.has(e.event_id))missing.push('vaccinations.duplicate_event_id');ids.add(e.event_id);
    for(const k of ['vaccine_category','administered_on'])if(e[k].state!=='known')missing.push(`vaccinations.${k}`);
    if(e.administered_on.state==='known'){
      if(e.administered_on.value>c.assessment_date)missing.push('vaccinations.future_date');
      const key=`${e.vaccine_category.value}:${e.administered_on.value}`;
      if(dates.has(key))missing.push('vaccinations.conflicting_dates');dates.add(key);
    }
  }
  return [...new Set(missing)].sort();
}
export function toEvidenceCitation(id, record) {
  if(!object(record))return null;
  const r=record.citation||record, locator=r.locator;
  const location=keys(locator,['page'])&&Number.isInteger(locator.page)&&locator.page>0 ? {page:locator.page} :
    keys(locator,['worksheet','cell_range'])&&text(locator.worksheet)&&text(locator.cell_range) ? {worksheet:locator.worksheet,cell_range:locator.cell_range} : null;
  if(!text(id)||!sources.has(r.source_id)||!text(r.supporting_passage)||!text(r.document_version)||
     !strictDate(r.document_date)||!strictDate(r.effective_from)||!location||
     !(r.effective_until===null||(strictDate(r.effective_until)&&r.effective_until>r.effective_from)))return null;
  return {schema_version:'1.0.0',citation_id:id,source_id:r.source_id,supporting_passage:r.supporting_passage,
    document_version:r.document_version,document_date:r.document_date,locator:location,
    effective_from:r.effective_from,effective_until:r.effective_until,verification_status:'unverified'};
}
const unknown=(reason,missing=[])=>({status:'unknown',reason,missing_information:[...new Set(missing)].sort(),provenance:[]});
export function adaptAssessment(native,c,category,options={}) {
  validateContext(c);if(!categories.includes(category))throw new Error('UNSUPPORTED_VACCINE');
  const missing=gaps(c), item=native?.results?.find(r=>r.vaccine===nativeIds[categories.indexOf(category)]);
  let reason=missing.length?'INFORMATION_MISSING':'RUNTIME_MIGRATION_NOT_APPROVED';
  if(native?.assumptions?.length)reason='NATIVE_ASSUMPTIONS_NOT_APPROVED';
  if(!missing.length&&native&&!item)reason='NATIVE_OUTPUT_INCOMPATIBLE';
  const registry=options.evidenceById||{}, citations=new Map(), steps=[];
  const dims=[['clinical','clinical','recommended'],['cantonal_permission','cantonal','canton'],
    ['medical_order','cantonal','doctor'],['doctor_required','cantonal',null],['insurance','insurance','covered']];
  const assessment={schema_version:'1.0.0',assessment_id:`${c.context_id}:${category}:${c.assessment_date}`,context_id:c.context_id,
    assessment_date:c.assessment_date,vaccine_category:category};
  for(const [field,dimension,layer] of dims){
    const conflict=field==='cantonal_permission'&&item?.layers?.canton?.differsFromPharmaSuisse;
    const why=conflict?'UNRESOLVED_SOURCE_CONFLICT':reason;
    assessment[field]=unknown(why,missing.length?missing:['qualified_runtime_and_evidence_approval']);
    const ids=[];
    for(const id of (item?.layers?.[layer]?.cite||[])){
      const citation=toEvidenceCitation(id,registry[id]);
      if(citation && citation.document_date<=c.assessment_date && citation.effective_from<=c.assessment_date &&
         (citation.effective_until===null||c.assessment_date<citation.effective_until) &&
         !(citation.source_id==='D02'&&c.assessment_date<'2027-01-01')){citations.set(id,citation);ids.push(id);}
    }
    steps.push({step_id:field,dimension,input_fields:['assessment_date','age_years','canton','pregnancy','risk_factors','vaccinations'],
      evaluated_rule_ids:[],citation_ids:[...new Set(ids)],result:'unknown',reason:why});
  }
  assessment.safety={schema_version:'1.0.0',decision:unknown(missing.length?'INFORMATION_MISSING':'NO_NATIVE_VERIFIED_SAFETY_OUTPUT',missing),escalation_reasons:[]};
  steps.push({step_id:'safety',dimension:'safety',input_fields:['pregnancy','risk_factors','vaccinations'],evaluated_rule_ids:[],citation_ids:[],result:'unknown',reason:assessment.safety.decision.reason});
  for(const [i,calc] of (item?.history?.calc||[]).entries()){
    const code=typeof calc.code==='string'&&/^[A-Z0-9_]+$/.test(calc.code)?calc.code:'NATIVE_CALCULATION';
    steps.push({step_id:`calculation-${i}`,dimension:'clinical',input_fields:['vaccinations','assessment_date'],
      evaluated_rule_ids:[],citation_ids:[],result:'unknown',reason:`NATIVE_CALCULATION_QUARANTINED:${code}`});
  }
  assessment.follow_up_questions=missing.map(k=>`PROVIDE:${k}`);
  assessment.trace={schema_version:'1.0.0',trace_id:`${assessment.assessment_id}:trace`,assessment_date:c.assessment_date,
    rule_set_version:'js-migration-quarantine-v1',steps,citations:[...citations.values()]};
  return assessment;
}
export function assessV1(nav,c,category,options={}) {
  try{
    validateContext(c);if(!categories.includes(category)||!['de','fr'].includes(options.language||'de'))throw new Error();
    // No unknowns become false, no guessed birthday, brand, signature or stamp.
    if(gaps(c).length||c.vaccinations.length)return {ok:true,assessment:adaptAssessment(null,c,category,options)};
    const native=nav.counter({date:c.assessment_date,age:c.age_years.value,canton:c.canton.value,
      vaccines:[nativeIds[categories.indexOf(category)]],facts:{pregnant:c.pregnancy.value,risk:{}}});
    return {ok:true,assessment:adaptAssessment(native,c,category,options)};
  }catch{return {ok:false,error:{code:'INVALID_OR_UNSUPPORTED_RUNTIME_INPUT',fields:[]}};}
}
export function adaptExtraction(raw) {
  if(!object(raw)||!text(raw.extraction_id)||!Array.isArray(raw.entries)||'statuses' in raw)throw new Error('EXTRACTION_INPUT_REQUIRED');
  const entries=raw.entries.map((e,i)=>{
    if(!object(e))throw new Error('INVALID_EXTRACTION_ENTRY');
    const readable=e.legible!==false, category=categories.includes(e.vaccine_category)?e.vaccine_category:null;
    const date=readable&&strictDate(e.date)?e.date:null, product=readable&&text(e.product)?e.product:null;
    const known=v=>({state:'known',value:v}), unresolved=reason=>({state:'unknown',reason});
    return {entry_id:`entry-${i}`,candidate:{schema_version:'1.0.0',event_id:`extracted-${i}`,
      vaccine_category:readable&&category?known(category):unresolved('CATEGORY_REQUIRES_REVIEW'),
      administered_on:date?known(date):unresolved('DATE_REQUIRES_REVIEW'),product_name:product?known(product):unresolved('PRODUCT_REQUIRES_REVIEW'),
      confirmation_status:'unconfirmed',origin:'booklet_extraction'},confidence:null,
      uncertain_fields:[...(!category||e.legible!==true?['vaccine_category']:[]),...(!date||e.legible!==true?['administered_on']:[]),...(!product||e.legible!==true?['product_name']:[])],requires_pharmacist_review:true};
  });
  return {schema_version:'1.0.0',extraction_id:raw.extraction_id,status:entries.length?'needs_review':'failed',entries,
    warnings:['UNCONFIRMED_EXTRACTION_NOT_VACCINATION_HISTORY','PAGE_BOX_TEXT_CORRECTION_METADATA_NEEDS_APPROVED_EXTENSION'],correction_required:true};
}
