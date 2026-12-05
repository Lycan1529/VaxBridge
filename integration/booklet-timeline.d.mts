/** Temporary local evidence sidecar; existing v1/demo contracts are unchanged. */
export type TimelineReviewState = 'confirmed' | 'corrected' | 'needs_review' | 'unclear' | 'rejected' | 'information_missing';
export type TimelineCategory = 'influenza' | 'covid_19' | 'tbe' | 'herpes_zoster' | 'dtp_polio_booster' | 'pneumococcal' | 'meningococcal' | 'rsv';
export interface TimelineBox {x:number;y:number;width:number;height:number}
export interface TimelinePage {page_id:string;document_id:string;page_index:number;asset_ref:string}
export interface TimelineSource {page_id:string|null;raw_text:string;creation_reason:string;bbox:TimelineBox|null}
export interface TimelineValues {
  display_label:string;vaccine_categories:TimelineCategory[];date:string|null;product:string;
  documentation:'stamp'|'signature'|'none'|'copied'|'patient_report'|'unknown';legible:boolean|null;
  source:TimelineSource;
}
export interface TimelineInputEntry extends TimelineValues {id:string;confidence:number|null}
export interface TimelineActor {at:string;reviewer_id?:string;initials?:string|null;notes?:string}
export interface TimelineReview extends TimelineActor {reviewer_id:string;identity_scope:'local_reference'|'session_reference';initials:string|null;notes:string}
export interface TimelineEntry extends TimelineInputEntry {
  original:TimelineValues;review_state:TimelineReviewState;review:TimelineReview|null;
  corrections:Array<TimelineReview&{before:TimelineValues;after:TimelineValues}>;
  review_actions:Array<TimelineReview&{type:'edit'|'review';before_state:TimelineReviewState;after_state:TimelineReviewState}>;
  reviewed_digest:string|null;usedInAssessment:boolean;uncertainty_markers:string[];
}
export interface TimelineSnapshot {
  schema_version:'timeline-v0';session_id:string;extraction_id:string;revision:number;
  pages:TimelinePage[];entries:TimelineEntry[];
}
export interface TimelineHandoff {
  schema_version:'timeline-handoff-v0';session_id:string;extraction_id:string;revision:number;assessment_date:string;
  ready_for_assessment:boolean;has_unresolved:boolean;no_documented_vaccination_found:boolean;warnings:string[];
  history:Array<{id:string;date:string;product:string;review:'confirmed';verified:'stamp'|'signature';legible:true;reviewedBy:string;reviewedAt:string}>;
  exclusions:Array<{entry_id:string;reasons:string[];review_state:TimelineReviewState}>;
  review_metadata:TimelineEntry[];clinical_approval:'not_approved';
}
export function createTimelineReview(input:{session_id:string;extraction_id:string;pages:TimelinePage[];entries:TimelineInputEntry[]}):Readonly<{
  snapshot():TimelineSnapshot;
  edit(id:string,patch:Partial<Omit<TimelineValues,'source'>>&{bbox?:TimelineBox|null;page_id?:string|null},action:TimelineActor):TimelineSnapshot;
  review(id:string,action:TimelineActor&{state:TimelineReviewState}):TimelineSnapshot;
  prepareHandoff(options:{session_id:string;revision:number;assessment_date:string}):TimelineHandoff;
  recordAssessmentUse(receipt:{session_id:string;revision:number;assessment_ref:string;entry_ids:string[]}):TimelineSnapshot;
  appendExtraction(batch:{session_id:string;pages:TimelinePage[];entries:TimelineInputEntry[]}):TimelineSnapshot;
  endSession():void;
}>;
