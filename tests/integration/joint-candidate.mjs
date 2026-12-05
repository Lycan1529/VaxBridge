/** Independent Task08 synthetic/static probes. No network/model/clinical expected answers. */
import fs from 'node:fs';import path from 'node:path';import cp from 'node:child_process';
import {createHash} from 'node:crypto';import {EventEmitter} from 'node:events';
const [repo,root,revision]=process.argv.slice(2);
if(!repo||!root||!revision||!/^[a-f0-9]{40}$/.test(revision))throw Error('repo snapshot full_revision required');
const files=['frontend/server/claude-explain.mjs','frontend/src/features/explainer/askClient.ts','frontend/src/features/explainer/PatientWindow.tsx','frontend/src/features/explainer/Explainer.tsx','frontend/src/features/explainer/sheet.ts','frontend/src/integration/v1.ts','frontend/src/state.ts','engine/src/engine.js'];
const sources={},hashes={};
for(const file of files){const actual=fs.readFileSync(path.join(root,file));const expected=cp.execFileSync('git',['-C',repo,'show',revision+':'+file]);if(!actual.equals(expected))throw Error('SNAPSHOT_IDENTITY_MISMATCH');sources[file]=actual.toString();hashes[file]=createHash('sha256').update(actual).digest('hex');}
const checks=[];const record=(id,pass,evidence,kind='static')=>checks.push({id,status:pass?'PASS':'FAIL',kind,evidence});
const v1=sources[files[5]],sheet=sources[files[4]],client=sources[files[1]],ui=sources[files[2]],explainer=sources[files[3]],state=sources[files[6]];
record('INT08-01',v1.includes('js-demo-adapter')&&!/nativeEngineForAdapter[^;]*\.counter\(/s.test(v1),'Mandatory validated demonstration boundary; inspect integration/v1.ts');
record('INT08-02',state.includes('insuranceServiceDate')&&v1.includes('insuranceServiceDate'),'Independent service-date input/options mapping');
record('INT08-03',!sheet.includes('engine.citation('),'Patient sheet citation resolution uses validated registry aliases');
record('INT08-04',!explainer.includes('if (!results) return')&&!explainer.includes("r.verdict === 'NEED_INFO'"),'Standalone education must not require completed personal result');
record('INT08-05',!sheet.includes("cost: r.verdict === 'GIVE_COVERED'")&&!sheet.includes('POSSIBLE.has(r.verdict)'),'Patient insurance/administration cannot derive from flat native verdict');
record('INT08-06',/AbortController|AbortSignal|signal:/.test(client)&&/timeout|setTimeout/.test(client),'API client has no explicit timeout or cancellation without these controls');
record('INT08-07',/generation|requestId|AbortController/.test(ui)&&/live.current/.test(ui.slice(ui.indexOf('async function submit'))),'Late Q&A completion guarded against changed session/context/language');
record('INT08-08',!sheet.includes('p.benefitsTitle}:`, ...page.disease'),'Disease paragraphs are not reviewed vaccine-benefit claims');
// Replace only SDK import with a local class stub. All middleware/explain function bodies unchanged.
const source=sources[files[0]];const needle="import Anthropic from '@anthropic-ai/sdk';";
if(source.split(needle).length!==2)throw Error('SDK_STUB_SEAM_CHANGED');
const stub='class APIError extends Error {constructor(status,message){super(message);this.status=status;}};const Anthropic={APIError,AuthenticationError:class extends Error{},RateLimitError:class extends Error{},APIConnectionError:class extends Error{}};';
const mod=await import('data:text/javascript;base64,'+Buffer.from(source.replace(needle,stub)+'\nexport {Anthropic as __SDK};').toString('base64'));
function call(mw,body,origin){const req=Object.assign(new EventEmitter(),{url:'/api/explain',method:'POST',headers:{host:'local.test',...(origin===undefined?{}:{origin})},destroy(){}});return new Promise((resolve,reject)=>{const res={statusCode:0,setHeader(){},end(s){resolve({status:this.statusCode,body:JSON.parse(s)});}};Promise.resolve(mw(req,res,()=>resolve({next:true}))).catch(reject);queueMicrotask(()=>{req.emit('data',Buffer.from(JSON.stringify(body)));req.emit('end');});});}
const body={lang:'de',question:'SYNTHETIC QUESTION',context:'SYNTHETIC UNTRUSTED SHEET',history:[]};
const mw=(create,log=()=>{})=>mod.explainMiddleware({enabled:true,model:'synthetic-no-network',makeClient:()=>({beta:{messages:{create}}}),log});
const reply={stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify({answerable:true,answer:'SYNTHETIC_UNSUPPORTED_ADVICE'})}]};
let forwarded='';const accepted=await call(mw(async params=>{forwarded=params.messages[0].content;return reply;}),body);
record('INT08-09',accepted.body.answerable!==true,'Mock model answerable=true with unsupported uncited text accepted='+String(accepted.body.answerable===true),'synthetic middleware');
record('INT08-10',!forwarded.includes(body.context),'Arbitrary client sheet forwarded without registry/assessment binding='+String(forwarded.includes(body.context)),'synthetic middleware');
const logs=[];await call(mw(async()=>{throw new mod.__SDK.APIError(503,'SYNTHETIC_PRIVATE_SENTINEL');},m=>logs.push(m)),body);
record('INT08-11',!logs.join('').includes('SYNTHETIC_PRIVATE_SENTINEL'),'Mock API error payload copied into logger='+String(logs.join('').includes('SYNTHETIC_PRIVATE_SENTINEL')),'synthetic middleware');
let malformedCaught=false;try{await call(mw(async()=>reply),body,'not a URL');}catch{malformedCaught=true;}
record('INT08-12',!malformedCaught,'Malformed Origin causes unhandled middleware rejection='+String(malformedCaught),'synthetic middleware');
const disabled=mod.explainMiddleware({enabled:false,makeClient:()=>{throw Error('MUST_NOT_CALL');},model:'none'});
record('INT08-13',(await call(disabled,body)).status===404,'Disabled chat rejects without a client invocation','synthetic middleware');
record('INT08-14',(await call(mw(async()=>reply),body,'https://foreign.test')).status===403,'Foreign valid origin rejected','synthetic middleware');
console.log(JSON.stringify({revision,hashes,scope:'independent synthetic/static probes; no actual model or browser execution',checks,summary:{pass:checks.filter(c=>c.status==='PASS').length,fail:checks.filter(c=>c.status==='FAIL').length}},null,2));
// Findings deliberately do not make a regression green; any unresolved expected safety property exits1.
if(checks.some(c=>c.status==='FAIL'))process.exitCode=1;
