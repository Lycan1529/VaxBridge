/** Local-only instrumentation. UI hooks must attest actual validation/interactivity.
 * No OCR, clinical decisions, persistence, telemetry or provider requests occur here.
 */
const STAGES=['compression','extraction','validation','rendering'];
const opaque=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
function unionDuration(spans){let end=-Infinity,total=0;for(const [a,b] of [...spans].sort((a,b)=>a[0]-b[0])){total+=Math.max(0,b-Math.max(end,a));end=Math.max(end,b);}return total;}
export function createBookletPerformanceRun({run_id,candidate_sha,executable_sha256,dataset_manifest_sha256,device_ref,actual_demo_device=false,page_count,now=()=>performance.now(),schedule=setTimeout,unschedule=clearTimeout,onDeadline=()=>{}}){
 if(!opaque(run_id)||!opaque(device_ref)||!(/^[a-f0-9]{40}$/).test(candidate_sha)||![executable_sha256,dataset_manifest_sha256].every(v=>(/^[a-f0-9]{64}$/).test(v))||!Number.isInteger(page_count)||page_count<1||page_count>100||typeof actual_demo_device!=='boolean')throw new TypeError('Invalid benchmark identity');
 const identity={run_id,candidate_sha,executable_sha256,dataset_manifest_sha256,device_ref,actual_demo_device,page_count};
 const controller=new AbortController(),active=new Map(),spans=Object.fromEntries(STAGES.map(s=>[s,[]])),completed=new Map(),validated=new Set(),requestIds=new Set(),requestedPages=new Set();
 let validationRevision=0,renderedRevision=-1,renderStartedRevision=-1;
 let status='processing',last=now(),origin=last,first=null,total=null,timer,callbackFailed=false,requestSeq=0,finished=0,repeats=0,peak=0;
 if(!Number.isFinite(origin))throw new TypeError('Invalid monotonic clock');
 const read=()=>{const t=now();if(!Number.isFinite(t)||t<last)throw new RangeError('Invalid monotonic clock');last=t;return t-origin;};
 const page=i=>Number.isInteger(i)&&i>=0&&i<page_count;
 const key=(stage,i)=>`${stage}:${stage==='rendering'?'all':i}`;
 const deadline=()=>{if(status!=='processing')return;status='fallback_pending';unschedule(timer);controller.abort();try{onDeadline();}catch{callbackFailed=true;}};
 const processing=t=>{if(status==='processing'&&t>=60000)deadline();return status==='processing';};
 const rendered=()=>completed.has('rendering:all')&&!active.has('rendering:all')&&renderedRevision===validationRevision;
 timer=schedule(()=>{if(read()>=60000)deadline();},60000);
 function start(stage,i){const t=read();if(!processing(t)||!STAGES.includes(stage)||(stage!=='rendering'&&!page(i)))return false;const k=key(stage,i);if(active.has(k))return false;active.set(k,t);if((stage==='extraction'||stage==='validation')&&validated.delete(i))validationRevision++;if(stage==='rendering')renderStartedRevision=validationRevision;return true;}
 function end(stage,i){const t=read();if(!processing(t)||!STAGES.includes(stage)||(stage!=='rendering'&&!page(i)))return false;const k=key(stage,i);if(!active.has(k))return false;const a=active.get(k);active.delete(k);spans[stage].push([a,t]);completed.set(k,{start:a,end:t});if(stage==='rendering')renderedRevision=renderStartedRevision;return true;}
 return Object.freeze({signal:controller.signal,start,end,
  pageValidated(i){const t=read();if(!processing(t)||!page(i))return false;const extraction=completed.get(key('extraction',i)),validation=completed.get(key('validation',i));if(!extraction||!validation||active.has(key('extraction',i))||active.has(key('validation',i))||validation.start<extraction.end)return false;if(!validated.has(i)){validated.add(i);validationRevision++;}return true;},
  progressiveReady(){const t=read();if(!processing(t)||!validated.size||!rendered())return false;first??=t;return true;},
  timelineReady(){const t=read();if(!processing(t)||validated.size!==page_count||!rendered()||active.size||requestIds.size)return false;first??=t;total=t;status='timeline_ready';unschedule(timer);return true;},
  manualReviewReady(){const t=read();if(status==='processing'&&t>=60000)deadline();if(!['processing','fallback_pending'].includes(status))return false;status='manual_review_ready';total=t;unschedule(timer);controller.abort();return true;},
  cancel(){const t=read();if(!processing(t))return false;status='cancelled';total=t;unschedule(timer);controller.abort();return true;},
  requestStarted(i){const t=read();if(!processing(t)||!page(i))return null;if(requestedPages.has(i))repeats++;requestedPages.add(i);const id=++requestSeq;requestIds.add(id);peak=Math.max(peak,requestIds.size);return id;},
  requestFinished(id){read();if(!requestIds.delete(id))return false;finished++;return true;},
  snapshot(){const t=read();processing(t);const stages=Object.fromEntries(STAGES.map(s=>[s,spans[s].length?{wall_ms:unionDuration(spans[s]),work_ms:spans[s].reduce((sum,[a,b])=>sum+b-a,0)}:null]));return{schema_version:'booklet-performance-v0',...identity,status,elapsed_ms:t,total_ms:total,first_interactive_ms:first,stages,active_stages:STAGES.filter(s=>[...active.keys()].some(k=>k.startsWith(s+':'))),validated_pages:validated.size,requests:{started:requestSeq,finished,repeated_page_requests:repeats,peak_in_flight:peak,in_flight:requestIds.size},target_ms:30000,deadline_ms:60000,target_met:status==='timeline_ready'?total<=30000:status==='manual_review_ready'?false:null,deadline_met:['timeline_ready','manual_review_ready'].includes(status)?total<=60000:null,deadline_callback_failed:callbackFailed,accuracy:null,accuracy_review:'not_measured',personalised_output_gate:'NO_GO_PENDING_INTEGRATED_ACCEPTANCE'};}
 });
}
