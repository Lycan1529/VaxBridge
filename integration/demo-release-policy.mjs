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
/** Install BEFORE any patient Q&A handler. Does not alter the independently authorised booklet extraction route. */
export function disabledPatientQa(){return (req,res,next)=>{
 const route=(req.url||'').split('?')[0];
 if(!/(?:^|\/)api\/explain(?:\/status)?$/.test(route))return next();
 const status=route.endsWith('/status');res.statusCode=status?200:404;
 res.setHeader('content-type','application/json');res.setHeader('cache-control','no-store');
 res.end(JSON.stringify(status?{enabled:false,reason:'PATIENT_QA_DISABLED_FOR_DEMONSTRATION'}:{ok:false,error:'PATIENT_QA_DISABLED_FOR_DEMONSTRATION'}));
};}
