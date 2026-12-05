/** Local execution only. Restricted bundle/cases/results are never committed. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createDemoRuntime} from '../../integration/js-demo-adapter.mjs';
const [bundlePath,casesPath,outPath]=process.argv.slice(2);if(!outPath)throw Error('bundle cases output required');
const permitted=fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../data/processed'));
const destination=path.resolve(outPath);if(fs.lstatSync(destination,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Restricted output symlink');
const parent=fs.realpathSync(path.dirname(destination));
if(parent!==permitted&&!parent.startsWith(permitted+path.sep)||fs.existsSync(destination)&&!fs.realpathSync(destination).startsWith(permitted+path.sep))throw Error('Restricted output must remain in ignored data/processed');
const runtime=await createDemoRuntime(JSON.parse(fs.readFileSync(bundlePath))),cases=JSON.parse(fs.readFileSync(casesPath));
const results=[];
for(const c of cases){
 const observed=runtime.assess(c.query,{language:'de'});const r=observed.results?.[0];
 const locales=['fr','en','it'].map(language=>runtime.assess(c.query,{language}));
 const languageParity=locales.every(x=>JSON.stringify(x.results)===JSON.stringify(observed.results));
 const traceComplete=[...(r?.history?.cite||[]),...(r?.history?.calc||[]).flatMap(s=>s.cite||[])].every(id=>r.trace.citation_ids.includes(id)&&runtime.citation(id));
 const passed=traceComplete&&observed.ok&&r.clinical.status===c.expected.clinical_status&&(!c.expected.next_date||r.history?.due===c.expected.next_date)&&languageParity;
 results.push({fixture_id:c.fixture_id,status:passed?'PASS':'FAIL',expected:c.expected,observed_clinical:r?.clinical,observed_history:r?.history,language_parity:languageParity,full_output:observed});
}
const receipt={runtime_identity:runtime.identity,results,clinical_approval:'not_approved'};
fs.writeFileSync(outPath,JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(results.map(r=>({fixture:r.fixture_id,status:r.status,clinical:r.observed_clinical?.status,due:r.observed_history?.due,calc:r.observed_history?.calc?.map(x=>x.code)}))));
if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
