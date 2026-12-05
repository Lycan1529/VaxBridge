"""Build a restricted demo evidence bundle from EXISTING extraction and an explicit local review plan."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from scripts.validate_contracts import ROOT


def build(runtime,revision,pack,ingestion,plan):
    runtime=Path(runtime).resolve();pack=Path(pack).resolve()
    actual=subprocess.check_output(['git','-C',str(runtime),'rev-parse','HEAD'],text=True).strip()
    if actual!=revision or subprocess.check_output(['git','-C',str(runtime),'status','--porcelain']).strip():
        raise ValueError('Exact clean runtime revision required')
    sources={r['source_id']:r for r in ingestion['inventory']['sources']}
    if set(sources)!={'D01','D02','D03','D04','D05','T01'}:raise ValueError('All six source records required')
    for sid,record in sources.items():
        path=(pack/record['local_filename']).resolve()
        if not path.is_relative_to(pack) or not path.is_file() or sha256(path.read_bytes()).hexdigest()!=record['checksum_sha256']:
            raise ValueError('Source integrity failure:'+sid)
    pages={(p['source_id'],p['page']):p for d in ingestion['documents'] for p in d['passages']}
    paths={'engine':'engine/src/engine.js','rules':'engine/data/rules.json','cantons':'engine/data/cantons.json','products':'engine/data/products.json'}
    result={k+'Source':(runtime/v).read_text() for k,v in paths.items()}
    rules=json.loads(result['rulesSource']);native_cantons=json.loads(result['cantonsSource'])
    citations={}
    for key,spec in plan['citations'].items():
        if spec.get('review_status')!='source_supported_demo':raise ValueError('Explicit demo review state required')
        source=sources[spec['source_id']];page=pages[(spec['source_id'],spec['page'])]
        metadata=page.get('metadata',{})
        if any(metadata.get(k)!=source.get(k) for k in ['source_id','checksum_sha256','document_version']):
            raise ValueError('Cached extraction identity mismatch')
        citations[key]={**spec,'document_title':source['title'],'document_version':source['document_version'],'original_url':source.get('original_url'),
            'source_sha256':source['checksum_sha256'],'publication_date':source.get('publication_date'),
            'publication_date_raw':source.get('document_version'),'effective_from':spec.get('effective_from'),
            'effective_until':spec.get('effective_until'),'locator':{'page':spec['page']},
            'exact_passage':page['text'],'passage_kind':'exact_cached_pdf_page','clinical_approval':'not_approved'}
    native_ids={'covid_19':'covid19','herpes_zoster':'zoster','dtp_polio_booster':'dtp','pneumococcal':'pneumo','meningococcal':'meningo'}
    for row in ingestion['cantonal']['normalized_rules']:
        cat=native_ids.get(row['vaccine_category'],row['vaccine_category'])
        native_row=native_cantons['cantons'][row['canton']]['vaccines'][cat]
        status={'Allowed':'allowed','Not in cantonal list':'not_allowed','Follow-up doses only':'followup_only'}[row['declared_permission_wording']]
        if native_row['status']!=status:raise ValueError('Runtime/table mismatch')
        if native_row.get('minAge')!=row['minimum_age']:raise ValueError('Runtime/table age mismatch')
        if row['dose_restriction'] not in {'any','follow_up_only','unknown'} or (row['dose_restriction']=='follow_up_only')!=(status=='followup_only'):raise ValueError('Runtime/table dose mismatch')
        key='T01:'+native_row['source']['row'];source=sources['T01']
        cellset={k:row[k] for k in ['canton','vaccine_category','declared_permission_wording','minimum_age_wording','vaccine_conditions','general_conditions','source_reference','source_date_wording']}
        citations[key]={'source_id':'T01','document_title':source['title'],'document_version':source['document_version'],'original_url':source.get('original_url'),
          'source_sha256':source['checksum_sha256'],'publication_date':None,'publication_date_raw':source['document_version'],
          'effective_from':None,'effective_until':None,'locator':row['locator'],
          'exact_passage':json.dumps(cellset,ensure_ascii=False),'passage_kind':'structured_exact_cell_transcription',
          'scope':{'requires':{'facts.cantonalConditionsConfirmed':True}},'dimension_roles':['cantonal_permission'],'review_status':'source_supported_demo','clinical_approval':'not_approved',
          'source_kind':'frozen_organiser_table_not_independent_legal_approval','unresolved_conflict':bool(row['conflicting_evidence'])}
    evidence={'citations':citations,'aliases':plan.get('aliases',{}),'calculation_codes':plan.get('calculation_codes',[]),'clinical_approval':'not_approved'}
    result['evidenceSource']=json.dumps(evidence,ensure_ascii=False,separators=(',',':'))
    result['manifest']={'schema':'demo-evidence-v0','runtime_revision':revision,'rule_set_version':rules['meta']['version'],
      'demo_execution_date':__import__('datetime').datetime.now(__import__('datetime').timezone.utc).date().isoformat(),'knowledge_as_of':'2026-12-02','source_snapshots':{sid:s['checksum_sha256'] for sid,s in sources.items()},
      'sha256':{k:sha256(result[k+'Source'].encode()).hexdigest() for k in [*paths,'evidence']},
      'review_scope':'source_supported_demo','clinical_approval':'not_approved','usage_scope':'fictional_hackathon_only'}
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ['runtime','pack','ingestion','plan','output']:p.add_argument('--'+name,type=Path,required=True)
    p.add_argument('--revision',required=True);a=p.parse_args()
    if not a.output.resolve().is_relative_to((ROOT/'data/processed').resolve()):p.exit(2,'Restricted bundles must remain in ignored data/processed/.\n')
    try:r=build(a.runtime,a.revision,a.pack,json.loads(a.ingestion.read_text()),json.loads(a.plan.read_text()))
    except Exception:p.exit(2,'DEMO_BUNDLE_PREPARATION_FAILED: inspect inputs locally.\n')
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(r,ensure_ascii=False)+'\n')
    print(json.dumps({'runtime_revision':r['manifest']['runtime_revision'],'citation_count':len(json.loads(r['evidenceSource'])['citations']),'clinical_approval':'not_approved'}))


if __name__=='__main__':main()
