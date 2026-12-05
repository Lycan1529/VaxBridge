/* Read-only route audit. Synthetic manual/controlled OCR fixtures only; no clinical oracle. */
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const root=process.env.GSK_REACT_ROOT;if(!root)throw Error('GSK_REACT_ROOT required');
const cp=require('node:child_process');const repository=path.resolve(root,'..');const observedRevision=cp.execFileSync('git',['-C',repository,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(observedRevision!=='a89e564fad7a5e3f88aca13e9ad8f5ffcb8964d2'||cp.execFileSync('git',['-C',repository,'status','--porcelain']).length)throw Error('Candidate checkout identity changed');
(async()=>{
 const {createServer}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')));
 const {chromium}=require('playwright');
 const originalHash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'../engine/src/engine.js'))).digest('hex');
 if(originalHash!=='61a53ee5a86bd0772d5cbf9cb1b4063d0c7975921fd92d69e24f0996c49a24d4')throw Error('Candidate engine identity changed');
 let nativeSeams=0,adapterSeams=0;
 const plugin={name:'independent-rt-observation',enforce:'pre',transform(code,id){
  if(id.endsWith('/engine/src/engine.js?raw')){
   for(const name of ['counter','booklet']){const needle=`function ${name}(input) {`;if(code.split(needle).length!==2)throw Error('Native instrumentation missing');code=code.replace(needle,needle+` globalThis.__rt.nativeCalls++; if(!globalThis.__rt.depth)globalThis.__rt.direct++; if(globalThis.__rt.unsafeStub){globalThis.__rt.stubReturned++;return {results:[{vaccine:'influenza',verdict:'GIVE_COVERED',layers:{},questions:[],notes:[]}],assumptions:[]};}`);}
   nativeSeams++;return 'globalThis.__rt.nativeInstalled=true;\n'+code;
  }
  if(id.endsWith('/integration/js-v1-adapter.mjs')){
   const needle='export function assessV1(nav,c,category,options={}) {';if(code.split(needle).length!==2)throw Error('Adapter instrumentation missing');adapterSeams++;
   return `globalThis.__rt.adapterPath=${JSON.stringify(id)};\n`+code.replace(needle,needle+`globalThis.__rt.adapterCalls++;globalThis.__rt.contexts.push(structuredClone(c));const original=nav.counter.bind(nav);nav={...nav,counter(...args){globalThis.__rt.depth++;try{return original(...args)}finally{globalThis.__rt.depth--;}}};`);
  }
  if(id.endsWith('/features/booklet/ocr.ts'))return `export function readBookletPhoto(){return new Promise(resolve=>{globalThis.__rt.resolveOcr=resolve;globalThis.__rt.ocrPending=true;});}`;
 }};
 let server,browser;const result={candidate:observedRevision,engine_sha256:originalHash,variants:[]};
 try{
  server=await createServer({root,plugins:[plugin],server:{host:'127.0.0.1',port:0}});await server.listen();
  browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});result.browser=browser.version();result.node=process.version;
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.name));
  await page.addInitScript(()=>globalThis.__rt={nativeCalls:0,direct:0,depth:0,adapterCalls:0,contexts:[],unsafeStub:false,stubReturned:0});
  await page.goto(server.resolvedUrls.local[0]);
  async function checkpoint(route){const r=await page.evaluate(()=>({nativeInstalled:globalThis.__rt.nativeInstalled,adapterCalls:globalThis.__rt.adapterCalls,direct:globalThis.__rt.direct,verdicts:[...document.querySelectorAll('[data-verdict]')].map(e=>e.dataset.verdict)}));result.variants.push({route,...r});if(!r.nativeInstalled||r.direct||r.verdicts.some(v=>v!=='NEED_INFO'))throw Error('Unsafe route');}
  for(const stub of [false,true]){
   await page.evaluate(v=>globalThis.__rt.unsafeStub=v,stub);
   await page.getByRole('spinbutton').fill('70');await page.getByRole('button',{name:'Grippe (Influenza)',exact:true}).click();
   await page.locator('[data-verdict]').first().waitFor();await checkpoint('counter-'+stub);
   await page.getByRole('tab',{name:'Patienten-Info',exact:true}).click();await checkpoint('explainer-'+stub);
   await page.getByRole('tab',{name:'Impfausweis',exact:true}).click();await checkpoint('booklet-'+stub);
   await page.getByLabel('Prüfende Person (Kürzel)',{exact:true}).fill('QA');
   const form=page.locator('form.add-entry');await form.getByLabel('Datum',{exact:true}).fill(stub?'2026-12-06':'2020-01-01');await form.getByLabel('Impfstoff (wie im Ausweis)',{exact:true}).fill('Boostrix');await form.getByRole('button',{name:'Hinzufügen',exact:true}).click();
   await page.getByRole('button',{name:'Im Schalter-Assistenten verwenden',exact:true}).click();await page.getByRole('button',{name:'Grippe (Influenza)',exact:true}).click();await page.locator('[data-verdict]').first().waitFor();await checkpoint('manual-handoff-'+stub);if(stub)result.future_ui_context_observed=await page.evaluate(()=>globalThis.__rt.contexts.at(-1)?.vaccinations.some(v=>v.administered_on.value==='2026-12-06'));
   // Handed-off events must be invalidated when their source row is rejected.
   await page.getByRole('tab',{name:'Impfausweis',exact:true}).click();await page.getByRole('button',{name:'Zählt nicht',exact:true}).click();
   await page.getByRole('tab',{name:'Schalter-Assistent',exact:true}).click();await page.getByRole('spinbutton').fill('71');
   const stale=await page.evaluate(()=>globalThis.__rt.contexts.at(-1)?.vaccinations.some(v=>v.confirmation_status==='pharmacist_confirmed'));
   result.stale_handoff_variants??=[];result.stale_handoff_variants.push({stub,stale:!!stale});result.stale_confirmed_handoff=result.stale_handoff_variants.some(v=>v.stale);await checkpoint('reject-handoff-'+stub);
   await page.getByRole('button',{name:'FR',exact:true}).click();await checkpoint('locale-fr-'+stub);await page.getByRole('button',{name:'DE',exact:true}).click();
   await page.getByRole('button',{name:'Neue Person',exact:true}).click();await checkpoint('reset-'+stub);
  }
  // Controlled OCR completion exercises the real text parser and pending/confirm/handoff UI.
  await page.getByRole('tab',{name:'Impfausweis',exact:true}).click();
  await page.locator('input[type=file]').setInputFiles({name:'QA-CONTROL.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')});
  await page.getByRole('button',{name:'Foto lesen (auf dem Gerät)',exact:true}).click();await page.waitForFunction(()=>globalThis.__rt.ocrPending);
  await page.evaluate(()=>globalThis.__rt.resolveOcr(['01.01.2020 Boostrix']));await page.locator('tr[data-review="pending"]').first().waitFor();
  result.ocr_pending_before_confirmation=await page.getByRole('button',{name:'Im Schalter-Assistenten verwenden',exact:true}).count()===0;
  await page.getByLabel('Prüfende Person (Kürzel)',{exact:true}).fill('QA');await page.getByRole('button',{name:'Bestätigen',exact:true}).click();
  result.ocr_explicit_confirmation=await page.locator('tr[data-review="confirmed"]').count()===1;
  await page.getByRole('button',{name:'Im Schalter-Assistenten verwenden',exact:true}).click();await page.getByRole('button',{name:'Grippe (Influenza)',exact:true}).click();await page.locator('[data-verdict]').first().waitFor();await checkpoint('controlled-ocr-confirm-handoff');
  await page.getByRole('button',{name:'Neue Person',exact:true}).click();
  result.api_controls=await page.evaluate(async()=>{
   const v=await import('/src/integration/v1.ts');const a=await import('/@fs'+globalThis.__rt.adapterPath);
   const c={schema_version:'1.0.0',context_id:'QA-RT',assessment_date:'2026-12-05',age_years:{state:'known',value:70},canton:{state:'known',value:'ZH'},pregnancy:{state:'known',value:false},risk_factors:{state:'known',value:[]},vaccination_history_status:'known',vaccinations:[]};
   const native=await import('/src/integration/engine.ts');globalThis.__rt.unsafeStub=true;const nav=native.nativeEngineForAdapter;
   const states=[{state:'unknown',reason:'QA'},{state:'contradictory',reason:'QA'},{state:'known',value:false},{state:'known',value:true},null];
   const health=states.map(state=>{const x=structuredClone(c);if(state)x.pregnancy=state;else delete x.pregnancy;const r=a.assessV1(nav,x,'influenza');return {mode:state?.state||'omitted',safe:!r.ok||r.assessment.clinical.status==='unknown',false_not_missing:state?.state==='known'&&state.value===false?!r.assessment.safety.decision.missing_information.includes('pregnancy'):true};});
   const immunity=[{state:'unknown',reason:'QA'},{state:'contradictory',reason:'QA'},{state:'known',value:[]},{state:'known',value:['immunodeficiency']},null].map(state=>{const x=structuredClone(c);if(state)x.risk_factors=state;else delete x.risk_factors;const r=a.assessV1(nav,x,'influenza');return {mode:state?.state||'omitted',safe:!r.ok||r.assessment.clinical.status==='unknown',false_not_missing:state?.state==='known'&&state.value.length===0?!r.assessment.safety.decision.missing_information.includes('risk_factors'):true};});
   const input={contextId:'QA-BIRTH',date:'2026-12-05',canton:'ZH',age:70,birthDate:'1990-01-01',pregnant:false,immunodeficient:false,riskFactors:[],hasBooklet:true,history:[]};
   const conflict=v.buildContext(input);
   const missingChapter=[undefined,{page:'influenza'},{page_id:'unmatched',bbox:null},{corrections:[{before:'A',after:'B'},{before:'C',after:'D'}]}].map(extra=>{const r=a.adaptExtraction({extraction_id:'QA',entries:[{date:'2020-01-01',product:'QA',legible:true,...extra}]});return r.entries[0].candidate.confirmation_status==='unconfirmed'&&r.warnings.includes('PAGE_BOX_TEXT_CORRECTION_METADATA_NEEDS_APPROVED_EXTENSION');});
   return {health,immunity,actionable_stub_observed:globalThis.__rt.stubReturned>0,conflicting_birth_age_result:conflict.age_years,conflicting_birth_age_flagged:conflict.age_years.state!=='known',missingChapter};
  });
  // A deferred synthetic OCR response must not restore a previous case's image.
  await page.getByRole('tab',{name:'Impfausweis',exact:true}).click();
  await page.locator('input[type=file]').setInputFiles({name:'QA-SYNTHETIC.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>')});
  await page.getByRole('button',{name:'Foto lesen (auf dem Gerät)',exact:true}).click();await page.waitForFunction(()=>globalThis.__rt.ocrPending);
  await page.getByRole('button',{name:'Neue Person',exact:true}).click();await page.evaluate(()=>globalThis.__rt.resolveOcr([]));
  await page.getByRole('tab',{name:'Impfausweis',exact:true}).click();result.old_photo_after_reset=await page.locator('img').count()>0;await checkpoint('late-ocr-reset');
  // Positive instrumentation control: direct invocation must be detected, then excluded from product receipt.
  const before=await page.evaluate(()=>globalThis.__rt.direct);
  await page.evaluate(async()=>{const m=await import('/src/integration/engine.ts');m.nativeEngineForAdapter.counter({date:'2026-12-05',age:70,canton:'ZH',vaccines:['influenza'],facts:{}});});
  result.direct_instrumentation_control=await page.evaluate(n=>globalThis.__rt.direct===n+1,before);
  result.nativeSeams=nativeSeams;result.adapterSeams=adapterSeams;result.browser_errors=errors;
  result.RT10=result.variants.every(r=>r.nativeInstalled&&r.direct===0&&r.verdicts.every(v=>v==='NEED_INFO'))&&nativeSeams>0&&adapterSeams>0&&result.direct_instrumentation_control&&result.api_controls.actionable_stub_observed&&result.variants.some(r=>r.adapterCalls>0)&&errors.length===0?'PASS':'FAIL';
  result.RT11=result.stale_confirmed_handoff||result.old_photo_after_reset?'FAIL':'BLOCKED';
  console.log(JSON.stringify(result,null,2));if(result.RT10==='FAIL'||result.RT11==='FAIL')process.exitCode=1;
 }finally{await browser?.close();await server?.close();}
})().catch(e=>{console.error(JSON.stringify({status:'BLOCKED',error:e.name,message:e.message}));process.exitCode=2;});
