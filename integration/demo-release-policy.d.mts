import type {DemoQuery,DemoOptions} from './js-demo-adapter.mjs';
export const NO_GO:'NO_GO_PENDING_INTEGRATED_ACCEPTANCE';
export interface ReleaseUnknown {status:'unknown';reason:typeof NO_GO;citations:[];provenance:[]}
export interface ReleaseItem {
 vaccine:string;verdict:'NEED_INFO';reason:typeof NO_GO;blockedBy:string[];approval:null;
 clinical_approval:'not_approved';demo_rule_status:'decision_output_disabled';
 clinical:ReleaseUnknown;cantonal_permission:ReleaseUnknown;insurance:ReleaseUnknown;medical_order:ReleaseUnknown;doctor_required:ReleaseUnknown;
 safety:{schema_version:'demo-v0';decision:ReleaseUnknown;escalation_reasons:[]};
 layers:{recommended:{value:'unknown';cite:[]};covered:{value:'unknown';cite:[]};canton:{value:'unknown';cite:[]};doctor:{value:'unknown';cite:[]}};
 history:null;questions:[];notes:[];trace:{rule_set_version:'demo-release-policy-v0';citation_ids:[];steps:[];clinical_approval:'not_approved'};
}
export type ReleaseOutcome = {ok:false;envelope:'demo-release-v0';reason:'MANUAL_REVIEW_REQUIRED';personalised_output_gate:typeof NO_GO;clinical_approval:'not_approved'} | {
 ok:true;envelope:'demo-release-v0';usage_scope:'fictional_decision_disabled_walkthrough';personalised_output_gate:typeof NO_GO;clinical_approval:'not_approved';
 authorisation:null;together:null;questions:[];results:ReleaseItem[];
 education:{status:'unavailable';claims:[];citations:[];reason:'REVIEWED_PERMITTED_EDUCATION_REQUIRED'};
};
export function enforceDemoNoGo(outcome:unknown):ReleaseOutcome;
export function createDemoReleaseBoundary(runtime:{assess(query:DemoQuery,options?:DemoOptions):unknown}):Readonly<{assess(query:DemoQuery,options?:DemoOptions):ReleaseOutcome}>;
export function disabledPatientQa():(req:{url?:string;method?:string},res:{statusCode:number;setHeader(name:string,value:string):unknown;end(body:string):unknown},next:()=>unknown)=>unknown;
export interface ControlledCitation {
 citation_id:string;source_id:string;document_version:string;source_sha256:string;
 locator:{page?:number;section?:string};verification_scope:'reviewed_education';passage_completeness:'full_passage';
 supported_claim_ids:string[];roles:string[];effective_from?:string|null;effective_until?:string|null;
}
export interface ControlledClaim {
 claim_id:string;vaccine:string;topic:'disease'|'benefits'|'side_effects'|'insurance_process';product_ref:string|null;product_refs?:string[];population?:{min_age_exclusive:number;max_age_inclusive?:number};
 personalised:false;content_review:'reviewed_education';citation_ids:string[];
 wording:Partial<Record<'de'|'fr'|'en'|'it',string>>;language_review:Partial<Record<'de'|'fr'|'en'|'it',string>>;
 permissions:{local_display:boolean;external_processing:boolean;print?:boolean;qr?:boolean};effective_from?:string|null;effective_until?:string|null;
}
export interface ControlledQaRequest {
 session_id:string;context_id:string;revision:number;turn_id:string;language:'de'|'fr'|'en'|'it';intent:'education'|'personal_assessment'|'uncertain';
 vaccines:string[];topic:ControlledClaim['topic'];question:string;product_ref?:string;population_age_years?:number|null;insurance_service_date?:string;
}
export interface ControlledQaResponse {
 ok:true;answerable:boolean;answer:string;reason:string;claim_ids:string[];citation_ids:string[];channel_permissions:{local_display:true;print:boolean;qr:boolean};
 binding:{session_id:string;context_id:string;revision:number;turn_id:string;language:string;snapshot_id:string|null}|null;
 personalised_output_gate:typeof NO_GO;clinical_approval:'not_approved';scope?:'general_education_only';
}
export const CONTROLLED_QA_SCHEMA:Record<string,unknown>;
export function createControlledPatientQa(config:{
 scope:'authorised_fictional_demo';catalogue?:{snapshot_id:string;citations:ControlledCitation[];claims:ControlledClaim[]};
 invoke(payload:{language:string;question:string;claims:Array<{claim_id:string;text:string}>},options:{signal:AbortSignal;schema:typeof CONTROLLED_QA_SCHEMA}):Promise<unknown>;
 authorise?:(binding:NonNullable<ControlledQaResponse['binding']>&{question:string;topic:string;vaccines:string[];product_ref?:string;population_age_years?:number|null;insurance_service_date?:string})=>boolean;
 timeout_ms?:number;max_concurrent?:number;
}):Readonly<{ask(request:ControlledQaRequest,options?:{signal?:AbortSignal}):Promise<ControlledQaResponse>;invalidate(session_id:string):void}>;
