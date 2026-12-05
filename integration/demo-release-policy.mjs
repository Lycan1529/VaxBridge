/** Release presentation/egress policy only; never computes vaccination or coverage decisions. */
export const NO_GO='NO_GO_PENDING_INTEGRATED_ACCEPTANCE';
const vaccines=new Set(['influenza','covid19','tbe','zoster','dtp','pneumo','meningo','rsv']);
const unknown=()=>({status:'unknown',reason:NO_GO,citations:[],provenance:[]});
const layer=()=>({value:'unknown',cite:[]});
const invalid=()=>({ok:false,envelope:'demo-release-v0',reason:'MANUAL_REVIEW_REQUIRED',personalised_output_gate:NO_GO,clinical_approval:'not_approved'});
/** Whitelist construction: raw prose, native drafts, costs, referrals and calculation dates never spread through. */
export function enforceDemoNoGo(outcome){
 if(!outcome||outcome.ok!==true||!Array.isArray(outcome.results)||outcome.results.some(r=>!vaccines.has(r?.vaccine)))return invalid();
 return {ok:true,envelope:'demo-release-v0',usage_scope:'fictional_decision_disabled_walkthrough',personalised_output_gate:NO_GO,clinical_approval:'not_approved',authorisation:null,together:null,questions:[],
  education:{status:'unavailable',claims:[],citations:[],reason:'REVIEWED_PERMITTED_EDUCATION_REQUIRED'},
  results:outcome.results.map(r=>({vaccine:r.vaccine,verdict:'NEED_INFO',reason:NO_GO,blockedBy:[NO_GO],approval:null,clinical_approval:'not_approved',demo_rule_status:'decision_output_disabled',
   clinical:unknown(),cantonal_permission:unknown(),insurance:unknown(),medical_order:unknown(),doctor_required:unknown(),safety:{schema_version:'demo-v0',decision:unknown(),escalation_reasons:[]},
   layers:{recommended:layer(),covered:layer(),canton:layer(),doctor:layer()},history:null,questions:[],notes:[],trace:{rule_set_version:'demo-release-policy-v0',citation_ids:[],steps:[],clinical_approval:'not_approved'}}))};
}
/** Wrap ONLY an already initialised validated demo adapter. No native or model fallback. */
export function createDemoReleaseBoundary(runtime){
 if(!runtime||typeof runtime.assess!=='function')throw Error('VALIDATED_ADAPTER_REQUIRED');
 return Object.freeze({assess(query,options){try{return enforceDemoNoGo(runtime.assess(query,options));}catch{return invalid();}}});
}
/** Optional operator shutdown only; NOT the default under the superseding team-lead Q&A decision. Does not alter booklet extraction. */
export function disabledPatientQa(){return (req,res,next)=>{
 const route=(req.url||'').split('?')[0];
 if(!/(?:^|\/)api\/explain(?:\/status)?$/.test(route))return next();
 const status=route.endsWith('/status');res.statusCode=status?200:404;
 res.setHeader('content-type','application/json');res.setHeader('cache-control','no-store');
 res.end(JSON.stringify(status?{enabled:false,reason:'PATIENT_QA_DISABLED_FOR_DEMONSTRATION'}:{ok:false,error:'PATIENT_QA_DISABLED_FOR_DEMONSTRATION'}));
};}

/** Existing Claude service may select IDs only; displayed wording/citations never come from model prose. */
export const CONTROLLED_QA_SCHEMA={type:'object',additionalProperties:false,required:['answerable','claim_ids'],properties:{answerable:{type:'boolean'},claim_ids:{type:'array',items:{type:'string'},maxItems:8}}};
const languages=new Set(['de','fr','en','it']);
const educationalTopics=new Set(['disease','benefits','side_effects','insurance_process']);
const isText=v=>typeof v==='string'&&v.trim().length>0;
const isoDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
/** Trusted server catalogue/authorisation only. Never construct from request sheet/history/approval flags. */
export function createControlledPatientQa({scope,catalogue,invoke,authorise=()=>false,timeout_ms=10000,max_concurrent=3}){
 if(scope!=='authorised_fictional_demo'||typeof invoke!=='function'||typeof authorise!=='function'||!Number.isInteger(timeout_ms)||timeout_ms<1||timeout_ms>20000||!Number.isInteger(max_concurrent)||max_concurrent<1||max_concurrent>5)throw Error('INVALID_QA_CONFIGURATION');
 const data=JSON.parse(JSON.stringify(catalogue||{})),active=new Map();let inFlight=0;
 const refs=new Map((Array.isArray(data.citations)?data.citations:[]).filter(c=>c&&isText(c.citation_id)).map(c=>[c.citation_id,c]));
 const response=(binding,reason)=>({ok:true,answerable:false,answer:'',reason,claim_ids:[],citation_ids:[],channel_permissions:{local_display:true,print:false,qr:false},binding,personalised_output_gate:NO_GO,clinical_approval:'not_approved'});
 function supported(c,r){
  if(c.personalised!==false||c.content_review!=='reviewed_education'||c.language_review?.[r.language]!=='reviewed'||!isText(c.wording?.[r.language])||c.permissions?.local_display!==true||c.permissions?.external_processing!==true||!r.vaccines.includes(c.vaccine)||c.topic!==r.topic)return false;
  if(c.product_ref&&c.product_ref!==r.product_ref)return false;
  if(c.product_refs!==undefined&&(!Array.isArray(c.product_refs)||!c.product_refs.length||c.product_refs.some(p=>!isText(p))||!c.product_refs.includes(r.product_ref)))return false;
  if(c.population!==undefined){const min=c.population?.min_age_exclusive,max=c.population?.max_age_inclusive,age=r.population_age_years;if(!Number.isInteger(min)||min<0||min>130||!Number.isInteger(age)||age<0||age>130||age<=min||(max!==undefined&&(!Number.isInteger(max)||max<=min||max>130||age>max)))return false;}
  const day=r.insurance_service_date;
  if(c.topic==='insurance_process'&&(!isoDay(day)||!isoDay(c.effective_from)))return false;
  if(c.effective_from!==undefined&&c.effective_from!==null&&(!isoDay(c.effective_from)||!isoDay(day)||day<c.effective_from))return false;
  if(c.effective_until!==undefined&&c.effective_until!==null&&(!isoDay(c.effective_until)||!isoDay(day)||day>=c.effective_until))return false;
  return Array.isArray(c.citation_ids)&&c.citation_ids.length>0&&c.citation_ids.every(id=>{const s=refs.get(id);return s&&s.verification_scope==='reviewed_education'&&s.passage_completeness==='full_passage'&&Array.isArray(s.supported_claim_ids)&&s.supported_claim_ids.includes(c.claim_id)&&Array.isArray(s.roles)&&s.roles.includes(c.topic)&&(s.effective_until===undefined||s.effective_until===null||(isoDay(s.effective_until)&&isoDay(day)&&day<s.effective_until))&&(c.topic!=='insurance_process'||(['D02','D03'].includes(s.source_id)&&isoDay(s.effective_from)&&day>=s.effective_from))&&isText(s.document_version)&&/^[a-f0-9]{64}$/.test(s.source_sha256)&&((Number.isInteger(s.locator?.page)&&s.locator.page>0)||isText(s.locator?.section));});
 }
 function invalidate(session_id){const job=active.get(session_id);if(job){active.delete(session_id);job.controller.abort();}}
 async function ask(request,{signal}={}){
  let r;try{r=JSON.parse(JSON.stringify(request));}catch{return response(null,'INVALID_REQUEST');}
  if(!r||!['session_id','context_id','turn_id'].every(k=>isText(r[k]))||!Number.isInteger(r.revision)||r.revision<0||!languages.has(r.language)||!educationalTopics.has(r.topic)||!Array.isArray(r.vaccines)||!r.vaccines.length||!isText(r.question)||r.question.length>500)return response(null,'INVALID_REQUEST');
  const binding={session_id:r.session_id,context_id:r.context_id,revision:r.revision,turn_id:r.turn_id,language:r.language,snapshot_id:data.snapshot_id||null};
  if(r.intent!=='education')return response(binding,'PERSONALISED_OUTPUT_GATED');
  if(!isText(data.snapshot_id))return response(binding,'EVIDENCE_UNAVAILABLE');
  // Authorisation is supplied by the server/operator, never the user's fictional/approval flag.
  try{if(authorise({ ...binding,question:r.question,topic:r.topic,vaccines:[...r.vaccines],product_ref:r.product_ref,population_age_years:r.population_age_years,insurance_service_date:r.insurance_service_date})!==true)return response(binding,'FICTIONAL_SCOPE_NOT_AUTHORISED');}catch{return response(binding,'FICTIONAL_SCOPE_NOT_AUTHORISED');}
  const eligible=(Array.isArray(data.claims)?data.claims:[]).filter(c=>c&&isText(c.claim_id)&&supported(c,r)).slice(0,8);
  if(!eligible.length)return response(binding,'EVIDENCE_UNAVAILABLE');
  if(new Set(eligible.map(c=>c.claim_id)).size!==eligible.length)return response(binding,'INVALID_CATALOGUE');
  invalidate(r.session_id);if(signal?.aborted)return response(binding,'STALE_OR_CANCELLED');
  if(inFlight>=max_concurrent)return response(binding,'BUSY');
  const controller=new AbortController(),job={controller,binding};active.set(r.session_id,job);
  const cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true});let timer,timedOut=false,abort;
  try{
   const stopped=new Promise((_,reject)=>{abort=()=>reject(Error('CANCELLED'));controller.signal.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>{timedOut=true;controller.abort();},timeout_ms);});
   const payload={language:r.language,question:r.question,claims:eligible.map(c=>({claim_id:c.claim_id,text:c.wording[r.language]}))};
   let work;inFlight++;try{work=Promise.resolve(invoke(payload,{signal:controller.signal,schema:CONTROLLED_QA_SCHEMA}));}catch(error){inFlight--;throw error;}work.then(()=>{inFlight--;},()=>{inFlight--;});
   const raw=await Promise.race([work,stopped]);
   if(active.get(r.session_id)!==job||controller.signal.aborted)return response(binding,'STALE_OR_CANCELLED');
   if(raw?.answerable!==true||!Array.isArray(raw.claim_ids)||!raw.claim_ids.length||raw.claim_ids.length>8||new Set(raw.claim_ids).size!==raw.claim_ids.length)return response(binding,'UNSUPPORTED_ANSWER');
   const selected=raw.claim_ids.map(id=>eligible.find(c=>c.claim_id===id));if(selected.some(c=>!c))return response(binding,'UNSUPPORTED_ANSWER');
   return {...response(binding,'REVIEWED_GENERAL_INFORMATION'),answerable:true,answer:selected.map(c=>c.wording[r.language]).join('\n'),claim_ids:selected.map(c=>c.claim_id),citation_ids:[...new Set(selected.flatMap(c=>c.citation_ids))],scope:'general_education_only',channel_permissions:{local_display:true,print:selected.every(c=>c.permissions.print===true),qr:selected.every(c=>c.permissions.qr===true)}};
  }catch{return response(binding,timedOut?'TIMEOUT':controller.signal.aborted?'STALE_OR_CANCELLED':'PROVIDER_UNAVAILABLE');}
  finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort);signal?.removeEventListener('abort',cancel);if(active.get(r.session_id)===job)active.delete(r.session_id);}
 }
 return Object.freeze({ask,invalidate});
}
