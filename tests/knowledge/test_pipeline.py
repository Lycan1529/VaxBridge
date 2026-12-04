import json
from pathlib import Path
from openpyxl import Workbook
from tests.knowledge.test_ingestion import make_pdf, make_workbook, source_record


def test_metadata_workbook_and_reproducible_pipeline(tmp_path):
    from backend.ingestion.pipeline import run_ingestion
    root=tmp_path/'pack'; root.mkdir()
    make_pdf(root/'source.pdf'); make_workbook(root/'02_Cantonal_table.xlsx')
    record=source_record(); record2=source_record('02_Cantonal_table.xlsx'); record2['source_id']='T01'
    wb=Workbook(); ws=wb.active; ws.title='Sources'
    headers=['source_id','title','publisher','document_version','publication_date','effective_from','original_url','local_filename']
    ws.append(headers)
    for r in [record,record2]: ws.append([r[h] for h in headers])
    wb.save(root/'04_Sources_metadata.xlsx')
    first=run_ingestion(root,[record,record2],root/'04_Sources_metadata.xlsx','Sources')
    second=run_ingestion(root,[record,record2],root/'04_Sources_metadata.xlsx','Sources')
    assert first==second
    assert first['inventory']['missing_source_ids']==['D02','D03','D04','D05']
    assert first['cantonal']['coverage']['present_count']==1
    assert first['documents'][0]['passages'][0]['verification_status']=='unverified'
    assert first['status']=='partial_unverified'


def test_checksum_mismatch_prevents_extraction(tmp_path):
    from backend.ingestion.pipeline import run_ingestion
    make_pdf(tmp_path/'source.pdf'); record=source_record(); record['checksum_sha256']='bad'
    wb=Workbook(); ws=wb.active; ws.title='Sources'; headers=[k for k in record if k not in ('checksum_sha256','verification_status')]
    ws.append(headers); ws.append([record[k] for k in headers]); wb.save(tmp_path/'metadata.xlsx')
    result=run_ingestion(tmp_path,[record],tmp_path/'metadata.xlsx','Sources')
    assert result['documents']==[]
    assert 'checksum_mismatch' in {i['code'] for i in result['inventory']['issues']}


def test_source_metadata_formulas_never_become_trusted_values(tmp_path):
    from backend.ingestion.cantonal import read_source_metadata
    wb=Workbook(); ws=wb.active; ws.title='Sources'; record=source_record()
    headers=[k for k in record if k!='verification_status']; ws.append(headers)
    ws.append([record[k] for k in headers]); ws.cell(2,2,'="Synthetic title"'); wb.save(tmp_path/'metadata.xlsx')
    result=read_source_metadata(tmp_path/'metadata.xlsx','Sources')
    assert result['records']==[]
    assert result['issues'][0]['code']=='formula_requires_review'


def test_ingestion_cli_requires_clearance_before_reading_files(tmp_path):
    import subprocess, sys
    result=subprocess.run([sys.executable,'-m','scripts.ingest_sources','--pack',str(tmp_path),
        '--manifest',str(tmp_path/'not-present.json'),'--metadata-sheet','Sources',
        '--output',str(tmp_path/'out.json')],capture_output=True,text=True)
    assert result.returncode==2
    assert 'requires explicit authorization' in result.stderr
    assert not (tmp_path/'out.json').exists()


def test_pack_profile_extracts_with_unresolved_dates_without_verifying(tmp_path):
    from backend.ingestion.pipeline import run_ingestion
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    from tests.knowledge.test_pack_metadata import workbook
    make_pdf(tmp_path/'source.pdf')
    meta=tmp_path/'metadata.xlsx'
    workbook(meta,[['D01','(root)','source.pdf','Synthetic','Synthetic','PDF','DE','Month-only version','Synthetic','https://example.invalid','02.12.2026']])
    records=inspect_pack_metadata(meta,tmp_path)['source_records']
    report=run_ingestion(tmp_path,records,meta,'Sources',metadata_profile='pack')
    assert report['documents'][0]['passages'][0]['metadata']['publication_date'] is None
    assert report['documents'][0]['passages'][0]['verification_status']=='unverified'
    assert report['inventory']['sources'][0]['extraction_status']=='extracted_unverified'
    assert report['metadata_reconciliation']=='catalogue_fields_only_unverified'


def test_cli_reuses_pack_profile_and_prepares_disabled_review_records(tmp_path,monkeypatch,capsys):
    import scripts.ingest_sources as cli
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    from tests.knowledge.test_pack_metadata import workbook
    root=tmp_path/'pack';root.mkdir();make_pdf(root/'source.pdf')
    meta=root/'04_Sources_metadata.xlsx'
    workbook(meta,[['D01','(root)','source.pdf','Synthetic','Synthetic','PDF','DE','Unknown month','Synthetic','https://example.invalid','02.12.2026']])
    manifest=tmp_path/'manifest.json';manifest.write_text(json.dumps(inspect_pack_metadata(meta,root)['source_records']))
    monkeypatch.setattr(cli,'ROOT',tmp_path)
    output=tmp_path/'data'/'processed'/'report.json'
    code=cli.main(['--pack',str(root),'--manifest',str(manifest),'--metadata-sheet','Sources',
        '--metadata-profile','pack','--prepare-candidates','--output',str(output),'--authorized-local-processing'])
    assert code==0
    report=json.loads(output.read_text())
    assert report['metadata_reconciliation']=='catalogue_fields_only_unverified'
    assert report['candidate_review']['activated_rules']==0
    assert json.loads(capsys.readouterr().out)['verified_rules']==0
