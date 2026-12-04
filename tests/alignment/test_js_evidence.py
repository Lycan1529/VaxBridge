import json
from hashlib import sha256
from tests.knowledge.test_ingestion import make_pdf
from tests.knowledge.test_pack_metadata import workbook


def test_native_quotes_are_matched_but_never_self_verified(tmp_path):
    from backend.evidence.js_sources import audit_citations
    pack=tmp_path/'pack';pack.mkdir();make_pdf(pack/'source.pdf')
    workbook(pack/'04_Sources_metadata.xlsx',[
        ['D01','(root)','source.pdf','Synthetic','Synthetic','PDF','DE','Synthetic-v1','Synthetic','https://example.invalid','02.12.2026']])
    engine=tmp_path/'engine';(engine/'data').mkdir(parents=True)
    rules={'sources':{'D01':{'version':'Synthetic-v1'}},'citations':{
        'SYN-C1':{'doc':'D01','page':1,'quote':'SYNTHETIC local passage','verification_status':'verified'},
        'SYN-C2':{'doc':'D01','page':1,'quote':'invented source quotation'},
        'SYN-C3':{'doc':'D01','page':99,'quote':'SYNTHETIC'}}}
    (engine/'data/rules.json').write_text(json.dumps(rules));(engine/'data/cantons.json').write_text('{"cantons":{}}')
    report=audit_citations(engine,pack)
    byid={r['native_citation_id']:r for r in report['records']}
    assert byid['SYN-C1']['quote_match']=='exact_extracted_text'
    assert byid['SYN-C1']['verification_status']=='unverified'
    assert byid['SYN-C1']['source_checksum_sha256']==sha256((pack/'source.pdf').read_bytes()).hexdigest()
    assert byid['SYN-C1']['registry_candidate'] is None
    assert byid['SYN-C2']['quote_match']=='not_found'
    assert byid['SYN-C3']['quote_match']=='invalid_page'
    assert report['active_records']==0


def test_source_checksum_mismatch_prevents_quote_promotion(tmp_path):
    from backend.evidence.js_sources import audit_citations
    pack=tmp_path/'pack';pack.mkdir();make_pdf(pack/'source.pdf')
    workbook(pack/'04_Sources_metadata.xlsx',[
        ['D01','(root)','source.pdf','Synthetic','Synthetic','PDF','DE','Synthetic','Synthetic','https://example.invalid','02.12.2026']])
    engine=tmp_path/'engine';(engine/'data').mkdir(parents=True)
    (engine/'data/rules.json').write_text(json.dumps({'sources':{},'citations':{'SYN-C1':{'doc':'D01','page':1,'quote':'SYNTHETIC local passage'}}}))
    (engine/'data/cantons.json').write_text('{"cantons":{}}')
    report=audit_citations(engine,pack,expected_source_hashes={'D01':'0'*64})
    assert report['records'][0]['quote_match']=='source_integrity_mismatch'
    assert report['records'][0]['registry_candidate'] is None
    assert 'source_checksum_mismatch' in {i['code'] for i in report['issues']}


def table_fixture(engine):
    (engine/'data').mkdir(parents=True)
    (engine/'data/rules.json').write_text('{"sources":{},"citations":{}}')
    (engine/'data/cantons.json').write_text(json.dumps({'cantons':{'AG':{'vaccines':{'influenza':{'source':{'row':'AG|Influenza'}}}}}}))


def test_t01_cells_and_checksum_come_from_the_same_catalogue_path(tmp_path):
    from backend.evidence.js_sources import audit_citations
    from tests.knowledge.test_gsk_workbook import create_book
    from openpyxl import load_workbook
    pack=tmp_path/'pack';pack.mkdir()
    create_book(pack/'other.xlsx');create_book(pack/'02_Cantonal_table.xlsx')
    w=load_workbook(pack/'other.xlsx');w['Rules']['K2']='SYNTHETIC-METADATA-PATH';w.save(pack/'other.xlsx')
    workbook(pack/'04_Sources_metadata.xlsx',[
        ['T01','(root)','other.xlsx','Synthetic','Synthetic','XLSX','EN','Synthetic','Synthetic','https://example.invalid','02.12.2026']])
    engine=tmp_path/'engine';table_fixture(engine)
    r=audit_citations(engine,pack)['records'][0]
    assert r['worksheet_cells'][10]['value']=='SYNTHETIC-METADATA-PATH'
    assert r['source_checksum_sha256']==sha256((pack/'other.xlsx').read_bytes()).hexdigest()


def test_t01_symlink_outside_pack_is_never_inspected(tmp_path):
    from backend.evidence.js_sources import audit_citations
    from tests.knowledge.test_gsk_workbook import create_book
    pack=tmp_path/'pack';pack.mkdir();outside=tmp_path/'outside.xlsx';create_book(outside)
    (pack/'02_Cantonal_table.xlsx').symlink_to(outside)
    workbook(pack/'04_Sources_metadata.xlsx',[
        ['T01','(root)','02_Cantonal_table.xlsx','Synthetic','Synthetic','XLSX','EN','Synthetic','Synthetic','https://example.invalid','02.12.2026']])
    engine=tmp_path/'engine';table_fixture(engine)
    r=audit_citations(engine,pack)['records'][0]
    assert r['worksheet_cells']==[]
    assert r['quote_match']=='source_unavailable_or_unsafe'
    checked=audit_citations(engine,pack,expected_source_hashes={'T01':'0'*64})['records'][0]
    assert checked['source_integrity_status']=='unavailable'
