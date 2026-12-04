"""Observed workbook structure with invented non-clinical cells, never pack excerpts."""
from openpyxl import Workbook
import pytest
from backend.ingestion.cantonal import CANTONS, VACCINES

LABELS=['Influenza','COVID-19','TBE (FSME)','Herpes zoster (shingles)',
        'Diphtheria-tetanus-pertussis booster (± polio)','Pneumococcal','Meningococcal','RSV']
HEADERS=['Key','Canton','Canton name','Vaccine','Pharmacist may vaccinate','Min. age',
         'Prescription needed','Vaccine-specific note','pharmaSuisse 11.11.2026',
         'Status','Source','Source URL','Source date']


def create_book(path):
    w=Workbook();w.active.title='README';w.active.append(['Synthetic instructions'])
    for name in ['Overview','Rules','Cantons','National_2027']:w.create_sheet(name)
    w['Rules'].append(HEADERS)
    for canton in CANTONS:
        for label in LABELS:
            w['Rules'].append([f'{canton}|{label}',canton,'Synthetic canton',label,'Allowed',
                18,'SYNTHETIC prescription wording','SYNTHETIC condition','Allowed',
                'SYNTHETIC declared status','SYNTHETIC source','https://example.invalid','02.12.2026'])
    w['Cantons'].append(['Canton','Canton name','General conditions','Source','Source URL','Source date','Second check','Status'])
    for canton in CANTONS:w['Cantons'].append([canton,'Synthetic canton','SYNTHETIC general condition','SYNTHETIC source','https://example.invalid','02.12.2026','SYNTHETIC cross-check','SYNTHETIC status'])
    w['Overview'].append(['Canton','Canton name',*LABELS,'Overall status'])
    for canton in CANTONS:w['Overview'].append([canton,'Synthetic canton',*(['Y']*8),'SYNTHETIC'])
    w['National_2027'].append(['Topic','Rule from 01.01.2027','Source'])
    w.save(path)


def test_observed_layout_accounts_for_208_without_verifying(tmp_path):
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p)
    report=inspect_workbook(p)
    assert report['coverage']['present_count']==208
    assert report['coverage']['missing']==[]
    assert report['coverage']['verified_count']==0
    assert len(report['normalized_rules'])==208
    assert not any(i['code']=='missing_worksheet' for i in report['issues'])
    row=report['normalized_rules'][0]
    assert row['source_id']=='T01'
    assert row['permission']=='unknown'
    assert row['declared_permission']=='permitted'
    assert row['source_date']=='2026-12-02'
    assert row['source_reference']=='SYNTHETIC source'
    assert row['general_source_reference']=='SYNTHETIC source'
    assert row['locator']=={'worksheet':'Rules','cell_range':'A2:M2'}


def test_conflicts_missing_values_duplicates_and_follow_up_preserved(tmp_path):
    from openpyxl import load_workbook
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p);w=load_workbook(p)
    w['Rules']['I2']='Not in cantonal list'
    w['Rules']['F2']=None;w['Rules']['K2']=None
    w['Rules']['E3']='Follow-up doses only'
    w['Rules'].append([c.value for c in w['Rules'][2]])
    w.save(p)
    report=inspect_workbook(p)
    assert {'secondary_source_conflict','missing_minimum_age','missing_reference','duplicate_key'}<={i['code'] for i in report['issues']}
    assert report['normalized_rules'][1]['dose_restriction']=='follow_up_only'
    assert report['normalized_rules'][0]['conflicting_evidence']
    assert report['coverage']['present_count']==208


def test_uncached_overview_formula_never_becomes_authority(tmp_path):
    from openpyxl import load_workbook
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p);w=load_workbook(p)
    w['Overview']['C2']='=Rules!E2';w.save(p)
    report=inspect_workbook(p)
    assert 'overview_cache_missing' in {i['code'] for i in report['issues']}
    assert all(r['verification_status']=='unverified' for r in report['normalized_rules'])


def test_numeric_age_text_is_normalized_without_losing_wording(tmp_path):
    from openpyxl import load_workbook
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p);w=load_workbook(p)
    w['Rules']['F2']='18';w.save(p)
    row=inspect_workbook(p)['normalized_rules'][0]
    assert row['minimum_age']==18
    assert row['minimum_age_wording']=='18'
    assert row['permission']=='unknown'


def test_empty_rules_sheet_returns_coverage_failure_instead_of_crashing(tmp_path):
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'empty.xlsx';w=Workbook();w.active.title='Rules';w.save(p)
    result=inspect_workbook(p)
    assert result['coverage']['present_count']==0
    assert 'unsupported_columns' in {i['code'] for i in result['issues']}


def test_duplicate_overview_cannot_hide_an_earlier_disagreement(tmp_path):
    from openpyxl import load_workbook
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p);w=load_workbook(p)
    w['Overview']['C2']='N'
    duplicate=[c.value for c in w['Overview'][2]];duplicate[2]='Y';w['Overview'].append(duplicate);w.save(p)
    report=inspect_workbook(p)
    assert {'duplicate_overview_canton','worksheet_conflict'}<={i['code'] for i in report['issues']}
    conflict=report['normalized_rules'][0]['conflicting_evidence'][0]
    assert conflict['worksheet']=='Overview' and conflict['row']==2


def test_formula_and_cached_value_are_both_preserved(tmp_path):
    from openpyxl import load_workbook
    from zipfile import ZipFile
    from xml.etree import ElementTree as ET
    from backend.ingestion.cantonal import inspect_workbook
    p=tmp_path/'test.xlsx';create_book(p);w=load_workbook(p)
    w['Overview']['C2']='=Rules!E2';w.save(p)
    with ZipFile(p) as z:contents={name:z.read(name) for name in z.namelist()}
    ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    xml=ET.fromstring(contents['xl/worksheets/sheet2.xml'])
    cell=xml.find('.//m:c[@r="C2"]',ns);cell.set('t','str');cell.find('m:v',ns).text='Y'
    contents['xl/worksheets/sheet2.xml']=ET.tostring(xml)
    with ZipFile(p,'w') as z:
        for name,data in contents.items():z.writestr(name,data)
    report=inspect_workbook(p)
    assert report['rows']['Overview'][1][2]['value']=='=Rules!E2'
    assert report['cached_rows']['Overview'][1][2]['value']=='Y'
    assert report['normalized_rules'][0]['permission']=='unknown'
