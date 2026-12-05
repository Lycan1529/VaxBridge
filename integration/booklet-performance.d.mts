export type BookletPerformanceStage='compression'|'extraction'|'validation'|'rendering';
export interface BookletPerformanceOptions {
 run_id:string;candidate_sha:string;executable_sha256:string;dataset_manifest_sha256:string;
 device_ref:string;actual_demo_device?:boolean;page_count:number;
 now?:()=>number;schedule?:(callback:()=>void,delay_ms:number)=>unknown;
 unschedule?:(handle:unknown)=>void;onDeadline?:()=>void;
}
export interface BookletPerformanceSnapshot {
 schema_version:'booklet-performance-v0';run_id:string;candidate_sha:string;executable_sha256:string;dataset_manifest_sha256:string;
 device_ref:string;actual_demo_device:boolean;page_count:number;
 status:'processing'|'fallback_pending'|'timeline_ready'|'manual_review_ready'|'cancelled';
 elapsed_ms:number;total_ms:number|null;first_interactive_ms:number|null;
 stages:Record<BookletPerformanceStage,{wall_ms:number;work_ms:number}|null>;
 active_stages:BookletPerformanceStage[];validated_pages:number;
 requests:{started:number;finished:number;repeated_page_requests:number;peak_in_flight:number;in_flight:number};
 target_ms:30000;deadline_ms:60000;target_met:boolean|null;deadline_met:boolean|null;
 deadline_callback_failed:boolean;accuracy:null;accuracy_review:'not_measured';
 personalised_output_gate:'NO_GO_PENDING_INTEGRATED_ACCEPTANCE';
}
export function createBookletPerformanceRun(options:BookletPerformanceOptions):Readonly<{
 signal:AbortSignal;
 start(stage:BookletPerformanceStage,page_index?:number):boolean;
 end(stage:BookletPerformanceStage,page_index?:number):boolean;
 pageValidated(page_index:number):boolean;
 progressiveReady():boolean;timelineReady():boolean;manualReviewReady():boolean;cancel():boolean;
 requestStarted(page_index:number):number|null;requestFinished(request_id:number):boolean;
 snapshot():BookletPerformanceSnapshot;
}>;
