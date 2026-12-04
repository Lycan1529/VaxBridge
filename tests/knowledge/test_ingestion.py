"""Generated non-clinical documents only; no binary fixtures are committed."""
import hashlib
from copy import deepcopy
from openpyxl import Workbook
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject, DictionaryObject
import pytest


def source_record(name='source.pdf'):
    return {'source_id':'D01', 'title':'Synthetic document', 'publisher':'Synthetic publisher',
            'document_version':'test-only', 'publication_date':'2026-12-02',
            'effective_from':'2026-12-05', 'original_url':'https://example.invalid/source',
            'local_filename':name, 'verification_status':'unverified'}


def make_pdf(path):
    writer=PdfWriter()
    page=writer.add_blank_page(width=200, height=200)
    font=DictionaryObject({NameObject('/Type'):NameObject('/Font'), NameObject('/Subtype'):NameObject('/Type1'), NameObject('/BaseFont'):NameObject('/Helvetica')})
    page[NameObject('/Resources')]=DictionaryObject({NameObject('/Font'):DictionaryObject({NameObject('/F1'):writer._add_object(font)})})
    stream=DecodedStreamObject(); stream.set_data(b'BT /F1 12 Tf 10 100 Td (SYNTHETIC local passage) Tj ET')
    page[NameObject('/Contents')]=writer._add_object(stream)
    writer.add_blank_page(width=200,height=200)
    with path.open('wb') as handle: writer.write(handle)


def make_workbook(path, rows=None):
    wb=Workbook(); wb.active.title='Instructions'
    wb.active.append(['Synthetic workbook; not legal data'])
    for sheet in ['Overview','Rules','Cantons','National_2027']: wb.create_sheet(sheet)
    headers=['canton','vaccine_category','permission','minimum_age','prescription','dose_restriction','vaccine_conditions','source_reference','source_date','verification_status']
    wb['Rules'].append(headers)
    for row in rows or [['ZH','influenza','unknown',None,'unknown','unknown',None,'synthetic-cell','2026-12-02','unverified']]: wb['Rules'].append(row)
    wb['Cantons'].append(['canton','general_conditions','verification_status'])
    wb['Cantons'].append(['ZH','SYNTHETIC exclusion, not medical content','unverified'])
    wb['Overview'].append(['canton','vaccine_category','permission'])
    wb['Overview'].append(['ZH','influenza','permitted'])
    wb['National_2027'].append(['SYNTHETIC future table'])
    wb.save(path)


def test_inventory_integrity_and_metadata_consistency(tmp_path):
    from backend.ingestion.inventory import inventory_sources
    path=tmp_path/'source.pdf'; make_pdf(path)
    record=source_record(); metadata=deepcopy(record)
    report=inventory_sources(tmp_path,[record],[metadata])
    assert report['sources'][0]['checksum_sha256']==hashlib.sha256(path.read_bytes()).hexdigest()
    assert report['sources'][0]['verification_status']=='unverified'
    assert report['sources'][0]['extraction_status']=='pending'
    assert not any(i['code']=='metadata_mismatch' for i in report['issues'])
    metadata['document_version']='different'
    assert 'metadata_mismatch' in {i['code'] for i in inventory_sources(tmp_path,[record],[metadata])['issues']}


def test_inventory_reports_duplicate_missing_corrupt_and_unlisted_files(tmp_path):
    from backend.ingestion.inventory import inventory_sources
    (tmp_path/'bad.pdf').write_bytes(b'not a pdf')
    (tmp_path/'unlisted.txt').write_text('synthetic')
    records=[source_record('bad.pdf'),source_record('missing.pdf')]
    report=inventory_sources(tmp_path,records,[])
    codes={i['code'] for i in report['issues']}
    assert {'duplicate_source_id','corrupt_file','missing_file','metadata_missing','unexpected_file'}<=codes
    assert set(report['missing_source_ids'])=={'D02','D03','D04','D05','T01'}


def test_inventory_rejects_path_escape(tmp_path):
    from backend.ingestion.inventory import inventory_sources
    report=inventory_sources(tmp_path,[source_record('../outside.pdf')],[])
    assert 'unsafe_path' in {i['code'] for i in report['issues']}


def test_pdf_preserves_pages_and_never_self_verifies(tmp_path):
    from backend.ingestion.documents import extract_pdf
    path=tmp_path/'source.pdf'; make_pdf(path)
    report=extract_pdf(path,source_record())
    assert len(report['passages'])==2
    assert report['passages'][0]['page']==1
    assert 'SYNTHETIC local passage' in report['passages'][0]['text']
    assert report['passages'][1]['page']==2
    assert all(p['verification_status']=='unverified' and p['manual_review_required'] for p in report['passages'])
    assert 'empty_page' in {i['code'] for i in report['issues']}


def test_workbook_inspects_every_sheet_and_preserves_uncertainty(tmp_path):
    from backend.ingestion.cantonal import inspect_workbook
    path=tmp_path/'table.xlsx'; make_workbook(path)
    result=inspect_workbook(path)
    assert set(result['sheets'])=={'Instructions','Overview','Rules','Cantons','National_2027'}
    assert result['coverage']['present_count']==1
    assert len(result['coverage']['missing'])==207
    rule=result['normalized_rules'][0]
    assert rule['permission']=='unknown'
    assert rule['verification_status']=='unverified'
    assert rule['general_conditions']=='SYNTHETIC exclusion, not medical content'
    assert rule['general_conditions_verification']=='unverified'
    assert rule['locator']=={'worksheet':'Rules','cell_range':'A2:J2'}
    assert {'worksheet_conflict','unverified_general_conditions'}<={i['code'] for i in result['issues']}


def test_workbook_coverage_208_and_duplicate_invalid_missing_reference(tmp_path):
    from backend.ingestion.cantonal import inspect_workbook
    cantons='AG AI AR BE BL BS FR GE GL GR JU LU NE NW OW SG SH SO SZ TG TI UR VD VS ZG ZH'.split()
    vaccines=['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv']
    rows=[[c,v,'unknown',None,'unknown','unknown',None,'synthetic','2026-12-02','unverified'] for c in cantons for v in vaccines]
    rows += [rows[0],['XX','bad-vaccine','yes',None,'unknown','unknown',None,None,None,'verified']]
    path=tmp_path/'table.xlsx'; make_workbook(path,rows)
    result=inspect_workbook(path)
    assert result['coverage']['present_count']==208
    assert result['coverage']['verified_count']==0
    assert result['coverage']['missing']==[]
    assert {'duplicate_key','invalid_canton','invalid_vaccine','missing_reference','invalid_permission'}<={i['code'] for i in result['issues']}


def test_formula_is_not_a_permission_and_unknown_layout_is_reported(tmp_path):
    from backend.ingestion.cantonal import inspect_workbook
    path=tmp_path/'table.xlsx'; make_workbook(path)
    from openpyxl import load_workbook
    wb=load_workbook(path); wb['Rules']['C2']='="permitted"'; wb['Rules']['A1']='Unmapped canton column'; wb.save(path)
    result=inspect_workbook(path)
    assert {'formula_requires_review','unsupported_columns'}<={i['code'] for i in result['issues']}
    assert result['normalized_rules']==[]
