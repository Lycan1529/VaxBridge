/** Local transient evidence review only. No clinical eligibility or schedule logic. */
import {strictDate} from './js-v1-adapter.mjs';
import {portableSha256} from './sha256.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const text=x=>typeof x==='string'&&x.trim().length>0;
const states=new Set(['confirmed','corrected','needs_review','unclear','rejected','information_missing']);
const accepted=new Set(['confirmed','corrected']);
const categories=new Set(['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv']);
const documented=new Set(['stamp','signature']);
function box(b){if(b===null)return;if(!b||!['x','y','width','height'].every(k=>typeof b[k]==='number'&&Number.isFinite(b[k]))||b.x<0||b.y<0||b.width<=0||b.height<=0||b.x+b.width>1||b.y+b.height>1)throw Error('INVALID_BBOX');}
function fields(e){
 if(typeof e.display_label!=='string'||typeof e.product!=='string'||!(e.date===null||typeof e.date==='string')||!Array.isArray(e.vaccine_categories)||e.vaccine_categories.some(c=>!categories.has(c))||new Set(e.vaccine_categories).size!==e.vaccine_categories.length||![true,false,null].includes(e.legible)||!['stamp','signature','none','copied','patient_report','unknown'].includes(e.documentation))throw Error('INVALID_ENTRY');
 box(e.source.bbox);
}
const current=e=>({display_label:e.display_label,vaccine_categories:clone(e.vaccine_categories),product:e.product,date:e.date,documentation:e.documentation,legible:e.legible,source:clone(e.source)});
const digest=e=>portableSha256(JSON.stringify(current(e)));
/** Imported OCR states/used flags never establish a review action. */
export function createTimelineReview(input){
 const doc=clone(input);if(!text(doc.session_id)||!text(doc.extraction_id)||!Array.isArray(doc.pages)||!Array.isArray(doc.entries))throw Error('INVALID_TIMELINE');
 const pages=new Map(),physical=new Set();
 for(const p of doc.pages){if(!text(p.page_id)||pages.has(p.page_id)||!text(p.document_id)||!Number.isInteger(p.page_index)||p.page_index<1||!text(p.asset_ref)||/^(https?:|file:|data:|javascript:)/i.test(p.asset_ref))throw Error('INVALID_PAGE');const key=p.document_id+':'+p.page_index;if(physical.has(key))throw Error('DUPLICATE_PAGE');physical.add(key);pages.set(p.page_id,p);}
 const entries=new Map();let revision=0,used=new Set(),closed=false,lastPrepared=null;
 function open(){if(closed)throw Error('SESSION_CLOSED');}
 for(const e of doc.entries){if(!text(e.id)||entries.has(e.id))throw Error('DUPLICATE_OR_INVALID_ENTRY_ID');if(!e.source||typeof e.source.raw_text!=='string'||typeof e.source.creation_reason!=='string'||!(e.confidence===null||typeof e.confidence==='number'&&Number.isFinite(e.confidence)&&e.confidence>=0&&e.confidence<=1))throw Error('INVALID_SOURCE_OR_CONFIDENCE');fields(e);
  const v={...current(e),id:e.id,confidence:e.confidence,original:current(e),corrections:[],review:null,review_state:!strictDate(e.date)||!text(e.product)?'information_missing':e.legible===false?'unclear':'needs_review',reviewed_digest:null,review_actions:[]};entries.set(v.id,v);
 }
 function actor(action){if(!action||typeof action.at!=='string'||!Number.isFinite(Date.parse(action.at))||new Date(action.at).toISOString()!==action.at)throw Error('INVALID_REVIEW_TIMESTAMP');if(action.reviewer_id!==undefined&&!text(action.reviewer_id))throw Error('INVALID_REVIEWER');if(action.initials!==undefined&&action.initials!==null&&typeof action.initials!=='string'||action.notes!==undefined&&typeof action.notes!=='string')throw Error('INVALID_REVIEW_METADATA');return {reviewer_id:action.reviewer_id||'session:'+doc.session_id,identity_scope:action.reviewer_id?'local_reference':'session_reference',at:action.at,initials:action.initials?.trim()||null,notes:action.notes||''};}
 function get(id){open();const e=entries.get(id);if(!e)throw Error('UNKNOWN_ENTRY');return e;}
 function evidenceReasons(e){const reasons=[];if(!strictDate(e.date))reasons.push('DATE_INCOMPLETE_OR_INVALID');if(!text(e.product)||!e.vaccine_categories.length)reasons.push('VACCINE_INFORMATION_MISSING');if(!documented.has(e.documentation))reasons.push('DOCUMENTATION_NOT_CONFIRMED');if(e.legible!==true)reasons.push('LEGIBILITY_UNRESOLVED');if(!pages.has(e.source.page_id))reasons.push('SOURCE_PAGE_MISSING');if(!e.source.bbox)reasons.push('SOURCE_REGION_MISSING');if(!text(e.source.raw_text)||!text(e.source.creation_reason))reasons.push('SOURCE_TEXT_OR_REASON_MISSING');return reasons;}
 function changed(){revision++;used=new Set();lastPrepared=null;}
 function snapshot(){open();return {schema_version:'timeline-v0',session_id:doc.session_id,extraction_id:doc.extraction_id,revision,pages:clone([...pages.values()]),entries:[...entries.values()].map(e=>({...clone(e),usedInAssessment:used.has(e.id),uncertainty_markers:[...evidenceReasons(e),...(e.confidence===null?['EXTRACTION_CONFIDENCE_UNKNOWN']:[])]})).sort((a,b)=>{const ad=strictDate(a.date),bd=strictDate(b.date);return ad&&bd?a.date.localeCompare(b.date):ad?-1:bd?1:0;})};}
 function edit(id,patch,action){const e=get(id),who=actor(action);if(!patch||Object.keys(patch).length===0||Object.keys(patch).some(k=>!['display_label','vaccine_categories','date','product','documentation','legible','bbox','page_id'].includes(k)))throw Error('INVALID_EDIT');
  const next=clone(e);for(const [k,v] of Object.entries(patch)){if(k==='bbox')next.source.bbox=clone(v);else if(k==='page_id')next.source.page_id=v;else next[k]=clone(v);}fields(next);if(e.review_actions.at(-1)?.at>who.at)throw Error('ACTION_ORDER');const before=current(e),after=current(next);if(JSON.stringify(before)===JSON.stringify(after))throw Error('NO_CHANGE');
  next.corrections.push({before,after,...who});next.review_actions.push({type:'edit',before_state:e.review_state,after_state:'needs_review',...who});next.review_state='needs_review';next.review=null;next.reviewed_digest=null;entries.set(id,next);changed();return snapshot();
 }
 function review(id,action){const e=get(id),who=actor(action);if(e.review_actions.at(-1)?.at>who.at)throw Error('ACTION_ORDER');if(!states.has(action.state))throw Error('INVALID_REVIEW_STATE');if(accepted.has(action.state)){const reasons=evidenceReasons(e);if(reasons.length)throw Error(reasons.join('|'));if(action.state==='corrected'&&!e.corrections.length)throw Error('CORRECTION_REQUIRED');if(action.state==='confirmed'&&e.corrections.length)throw Error('CORRECTED_REVIEW_REQUIRED');}
  e.review_actions.push({type:'review',before_state:e.review_state,after_state:action.state,...who});e.review_state=action.state;e.review=who;e.reviewed_digest=accepted.has(action.state)?digest(e):null;changed();return snapshot();
 }
 function prepareHandoff(options){open();if(options?.session_id!==doc.session_id)throw Error('SESSION_MISMATCH');if(options.revision!==revision)throw Error('REVISION_MISMATCH');if(!strictDate(options.assessment_date))throw Error('INVALID_ASSESSMENT_DATE');
  const audit=snapshot().entries,exclusions=[],eligible=[],seen=new Map();
  for(const e of audit){const reasons=[];if(!accepted.has(e.review_state))reasons.push(e.review_state==='rejected'?'REJECTED':'REVIEW_REQUIRED');else {reasons.push(...evidenceReasons(e));if(!e.review||e.reviewed_digest!==digest(e))reasons.push('REVIEW_INVALIDATED');if(e.date>options.assessment_date)reasons.push('DATE_AFTER_ASSESSMENT');}
   if(!reasons.length){const key=e.product.trim().toLowerCase()+':'+e.date;const earlier=seen.get(key);if(earlier){reasons.push('DUPLICATE_EVENT');const old=eligible.findIndex(x=>x.id===earlier);if(old>=0)eligible.splice(old,1);exclusions.push({entry_id:earlier,reasons:['DUPLICATE_EVENT'],review_state:get(earlier).review_state});}else seen.set(key,e.id);}
   if(reasons.length)exclusions.push({entry_id:e.id,reasons,review_state:e.review_state});else eligible.push(e);
  }
  const unresolved=exclusions.some(e=>e.review_state!=='rejected');const ready=!unresolved&&eligible.length>0;used.clear();lastPrepared=ready?{revision,entry_ids:eligible.map(e=>e.id)}:null;
  const history=ready?eligible.map(e=>({id:e.id,date:e.date,product:e.product,review:'confirmed',verified:e.documentation,legible:true,reviewedBy:e.review.reviewer_id,reviewedAt:e.review.at})):[];
  return {schema_version:'timeline-handoff-v0',session_id:doc.session_id,extraction_id:doc.extraction_id,revision,assessment_date:options.assessment_date,ready_for_assessment:ready,history,exclusions,has_unresolved:unresolved,no_documented_vaccination_found:eligible.length===0&&[...entries.values()].every(e=>e.review_state==='rejected'),warnings:eligible.length===0?['ABSENCE_OF_EVIDENCE_IS_NOT_ABSENCE_OF_VACCINATION']:[],review_metadata:audit.map(e=>({...e,usedInAssessment:used.has(e.id)})),clinical_approval:'not_approved'};
 }
 function appendExtraction(batch){open();if(batch?.session_id!==doc.session_id)throw Error('SESSION_MISMATCH');if(!Array.isArray(batch.entries)||!Array.isArray(batch.pages))throw Error('INVALID_EXTRACTION_BATCH');if(batch.entries.some(e=>entries.has(e.id)))throw Error('DUPLICATE_ENTRY_ID');const checked=createTimelineReview({session_id:doc.session_id,extraction_id:doc.extraction_id,pages:[...pages.values(),...batch.pages],entries:batch.entries}).snapshot();for(const p of checked.pages)pages.set(p.page_id,p);for(const e of checked.entries)entries.set(e.id,e);changed();return snapshot();}
 function recordAssessmentUse(receipt){open();if(receipt?.session_id!==doc.session_id)throw Error('SESSION_MISMATCH');if(receipt.revision!==revision||lastPrepared?.revision!==revision)throw Error('REVISION_MISMATCH');if(!text(receipt.assessment_ref)||!Array.isArray(receipt.entry_ids)||JSON.stringify([...receipt.entry_ids].sort())!==JSON.stringify([...lastPrepared.entry_ids].sort()))throw Error('ASSESSMENT_ENTRY_SET_MISMATCH');used=new Set(receipt.entry_ids);return snapshot();}
 function endSession(){lastPrepared=null;closed=true;revision++;used.clear();entries.clear();pages.clear();physical.clear();doc.entries=[];doc.pages=[];}
 return Object.freeze({snapshot,edit,review,prepareHandoff,recordAssessmentUse,appendExtraction,endSession});
}
