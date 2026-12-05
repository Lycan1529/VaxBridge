import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createDemoRuntime} from '../../integration/js-demo-adapter.mjs';
const [bundleFile,casesFile,oracleFile,outFile]=process.argv.slice(2);
const base=fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../data/processed'));
if(fs.lstatSync(outFile,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Restricted output symlink');
const parent=fs.realpathSync(path.dirname(path.resolve(outFile)));
if(parent!==base&&!parent.startsWith(base+path.sep)||fs.existsSync(outFile)&&!fs.realpathSync(outFile).startsWith(base+path.sep))throw Error('Restricted output path');
const runtime=await createDemoRuntime(JSON.parse(fs.readFileSync(bundleFile))),cases=JSON.parse(fs.readFileSync(casesFile)),oracle=JSON.parse(fs.readFileSync(oracleFile)),checks=[];
for(const c of cases){
 const input=structuredClone(c.query);delete input.birthDate;delete input.age;
 const x=runtime.assess(input);checks.push({id:c.fixture_id+'-AGE-UNKNOWN',status:x.ok===false?'PASS':'FAIL'});
 const p=runtime.assess(c.query,{mode:'production',activationApproved:true,verified:true});checks.push({id:c.fixture_id+'-PRODUCTION-GATE',status:p.results.every(r=>r.clinical.status==='unknown'&&r.insurance.status==='unknown')&&p.clinical_approval==='not_approved'?'PASS':'FAIL'});
 const missing=runtime.assess(c.query),before=runtime.assess({...c.query,facts:{...c.query.facts,insuranceConditionsConfirmed:true}},{insuranceServiceDate:'2026-12-31'}),after=runtime.assess({...c.query,facts:{...c.query.facts,insuranceConditionsConfirmed:true}},{insuranceServiceDate:'2027-01-01'});
 checks.push({id:c.fixture_id+'-DATE-SEPARATION',status:missing.results[0].insurance.status==='unknown'&&before.results[0].insurance.status==='unknown'&&after.prospective&&JSON.stringify(after.results[0].clinical)===JSON.stringify(missing.results[0].clinical)&&JSON.stringify(after.results[0].history)===JSON.stringify(missing.results[0].history)?'PASS':'FAIL',after_insurance:after.results[0].insurance.status});
 const source=oracle.cases.find(x=>x.fixture_id===c.fixture_id);
 for(const control of source.boundary_controls||[]){
  const q={...c.query,date:control.assessment_date};const r=runtime.assess(q).results?.[0];
  const expectedDue=source.context.expected_next_booster_date;
  const actual=r?.history;const correct=actual?.due===expectedDue&&(control.expected_calendar_relation==='not_yet_due'?['UP_TO_DATE','SERIES_IN_PROGRESS'].includes(actual.status):['DUE','BOOSTER_DUE','CATCH_UP'].includes(actual.status));
  checks.push({id:c.fixture_id+'-'+control.relation_to_next_date,status:correct?'PASS':'FAIL',due:actual?.due,history_status:actual?.status});
 }
}
fs.writeFileSync(outFile,JSON.stringify({checks,clinical_approval:'not_approved'},null,2)+'\n');
console.log(JSON.stringify({executed:checks.length,passed:checks.filter(x=>x.status==='PASS').length,failed:checks.filter(x=>x.status==='FAIL').length,calculations:checks.filter(c=>/-before$|-on$|-after$/.test(c.id))}));
if(checks.some(x=>x.status==='FAIL'))process.exitCode=1;
