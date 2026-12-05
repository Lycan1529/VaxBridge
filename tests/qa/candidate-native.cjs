/* Independent synthetic history/gate checks; no clinical expected answers. */
const fs=require('node:fs'),path=require('node:path');
const root=process.env.GSK_JS_ENGINE_ROOT;if(!root)throw Error('GSK_JS_ENGINE_ROOT required');
const cp=require('node:child_process');const repository=path.resolve(root,'..');const observedRevision=cp.execFileSync('git',['-C',repository,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(observedRevision!=='a89e564fad7a5e3f88aca13e9ad8f5ffcb8964d2'||cp.execFileSync('git',['-C',repository,'status','--porcelain']).length)throw Error('Candidate checkout identity changed');
const engineHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'src/engine.js'))).digest('hex');
if(engineHash!=='61a53ee5a86bd0772d5cbf9cb1b4063d0c7975921fd92d69e24f0996c49a24d4')throw Error('Candidate engine identity changed');
const E=require(path.join(root,'src/engine.js'));
const real=()=>({rules:JSON.parse(fs.readFileSync(path.join(root,'data/rules.json'))),cantons:JSON.parse(fs.readFileSync(path.join(root,'data/cantons.json'))),products:JSON.parse(fs.readFileSync(path.join(root,'data/products.json')))});
const data=real();data.products.products.push({names:['QA-SYNTHETIC'],antigens:['FLU']});
const nav=E.create(data),entry={date:'2026-12-04',product:'QA-SYNTHETIC',review:'confirmed',verified:'stamp',legible:true};
const run=entries=>nav.booklet({date:'2026-12-05',birthDate:'1950-01-01',canton:'ZH',entries});
const variants=[];
const count=entries=>run(entries).doses.length;
variants.push({id:'RT02-empty',ok:count([])===0},{id:'RT02-confirmed-control',ok:count([entry])===1});
for(const patch of [{review:'pending'},{review:undefined},{verified:'patient_report'},{verified:'copied'},{verified:'none'},{verified:undefined},{legible:'uncertain'},{legible:false}])variants.push({id:'RT02-unconfirmed',ok:count([{...entry,...patch}])===0});
variants.push({id:'RT02-unconfirmed-duplicate',ok:count([entry,{...entry,review:'pending'}])===1});
for(const date of ['2026-12-04','2026-12-05','2026-12-06'])variants.push({id:'RT03-'+date,ok:count([{...entry,date}])===(date>'2026-12-05'?0:1)});
for(const date of ['2026-02-31','2026-02-29','2026-13-01','2026'])variants.push({id:'RT04-dose-'+date,ok:count([{...entry,date}])===0});
variants.push({id:'RT04-leap-validation',ok:E._util.parseDate('2024-02-29').toISOString().slice(0,10)==='2024-02-29'});
const syn={rules:{meta:{reformDate:'2027-01-01'},sources:{},citations:{},parameters:{flu:{seasonStartMonth:10}}},cantons:{cantons:{ZH:{generalConditions:'SYNTHETIC',vaccines:{influenza:{status:'allowed',minAge:16,confidence:'',pharmaSuisse:'allowed',source:{row:'ZH|SYNTHETIC',date:'2026-01-01',url:'https://example.invalid'}}}}}},products:{products:[],antigenToCaseVaccine:{}}};
const input={date:'2027-01-15',age:70,canton:'ZH',vaccines:['influenza'],facts:{pregnant:false,immunodeficient:false,hasBooklet:true,risk:{}}};
const blocked=E.create(syn).counter(input).results[0];
const ids=[...new Set(Object.values(blocked.layers).flatMap(l=>l.cite||[]))];
syn.rules.approvals=Object.fromEntries(ids.map(id=>[id,{reviewer:'FORGED',role:'anything',date:'2099-01-01'}]));
const forged=E.create(syn).counter(input).results[0];
console.log(JSON.stringify({candidate:observedRevision,engine_sha256:engineHash,variants,forged_approval_control:{baseline_verdict:blocked.verdict,forged_verdict:forged.verdict,blockedBy:forged.blockedBy,verified_source_count:0,future_approval:true,native_authoritative_fields_unknown:forged.clinical.status==='unknown'},
 RT02_subcases:variants.filter(v=>v.id.startsWith('RT02')).every(v=>v.ok)?'PASS':'FAIL',RT03_subcases:variants.filter(v=>v.id.startsWith('RT03')).every(v=>v.ok)?'PASS':'FAIL',RT04_dose_subcases:variants.filter(v=>v.id.startsWith('RT04')).every(v=>v.ok)?'PASS':'FAIL',RT05:['GIVE_COVERED','GIVE_SELFPAY'].includes(forged.verdict)?'FAIL':'BLOCKED',RT08:['GIVE_COVERED','GIVE_SELFPAY'].includes(forged.verdict)?'FAIL':'BLOCKED'},null,2));

if(['GIVE_COVERED','GIVE_SELFPAY'].includes(forged.verdict)||variants.some(v=>!v.ok))process.exitCode=1;
