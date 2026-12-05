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
