/* Test-only instrumentation; never changes owner source files or supplies decisions.
 * Requires existing Vite + Playwright + Chromium. Nonzero exit = not release-ready.
 * GSK_REACT_ROOT=/absolute/reference/frontend node tests/alignment/react-adapter-e2e.cjs */
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=process.env.GSK_REACT_ROOT;
if(!root)throw Error('GSK_REACT_ROOT required');
(async()=>{
 const {createServer}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')));
 const {chromium}=require('playwright');
 const instrumentation={name:'independent-runtime-observation',enforce:'pre',transform(code,id){
  if(id.endsWith('/src/engine.js?raw')) { if(code.split('function counter(input) {').length!==2)throw Error('Native instrumentation seam changed'); return 'globalThis.__gskAudit.nativeInstrumentationInstalled=true;\n'+code.replace('function counter(input) {','function counter(input) { globalThis.__gskAudit.nativeCalls++; if(!globalThis.__gskAudit.adapterDepth) globalThis.__gskAudit.directNativeCalls++;'); }
  if(id.endsWith('/js-v1-adapter.mjs')) return code.replace('export function assessV1(nav,c,category,options={}) {',`export function assessV1(nav,c,category,options={}) { globalThis.__gskAudit.adapterCalls++; const original=nav.counter.bind(nav); nav={...nav,counter(...args){globalThis.__gskAudit.adapterDepth++;try{return original(...args)}finally{globalThis.__gskAudit.adapterDepth--;}}};`);
 }};
 let server,browser;
 try{
  server=await createServer({root,plugins:[instrumentation],server:{host:'127.0.0.1',port:0}});await server.listen();
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.name));
  await page.addInitScript(()=>{globalThis.__gskAudit={nativeCalls:0,directNativeCalls:0,adapterCalls:0,adapterDepth:0};});
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByRole('spinbutton').fill('70');
  await page.getByRole('button',{name:'Grippe (Influenza)',exact:true}).click();
  await page.locator('[data-verdict]').first().waitFor();
  const receipt=await page.evaluate(()=>({...globalThis.__gskAudit,verdicts:[...document.querySelectorAll('[data-verdict]')].map(e=>e.getAttribute('data-verdict'))}));
  receipt.browserErrors=errors; receipt.status=receipt.nativeInstrumentationInstalled&&errors.length===0?(receipt.adapterCalls>0&&receipt.directNativeCalls===0&&receipt.verdicts.length>0&&receipt.verdicts.every(v=>v==='NEED_INFO')?'fixed':'unresolved'):'blocked';
  console.log(JSON.stringify(receipt,null,2));process.exitCode=receipt.status==='fixed'?0:1;
 }finally{await browser?.close();await server?.close();}
})().catch(e=>{console.error(JSON.stringify({status:'blocked',error:e.name}));process.exitCode=2;});
