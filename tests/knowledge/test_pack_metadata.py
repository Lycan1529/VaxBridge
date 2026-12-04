from openpyxl import Workbook

HEADERS=['ID','Folder','File name','Title','Publisher / author','Type','Language','Date / version','What it is used for','Source URL','Retrieved on']


def workbook(path,rows):
    wb=Workbook(); ws=wb.active; ws.title='Sources'; ws.append(HEADERS)
    for row in rows: ws.append(row)
    wb.create_sheet('Notes').append(['Synthetic notes'])
    wb.save(path)


def test_catalogue_keeps_date_precision_and_does_not_invent_dates(tmp_path):
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    path=tmp_path/'metadata.xlsx'
    workbook(path,[['D01','documents','synthetic.pdf','Synthetic title','Synthetic publisher','PDF','DE','Stand Februar 2026','Synthetic purpose','https://example.invalid','02.12.2026']])
    result=inspect_pack_metadata(path,tmp_path)
    source=result['source_records'][0]
    assert source['source_id']=='D01'
    assert source['local_filename']=='documents/synthetic.pdf'
    assert source['document_version']=='Stand Februar 2026'
    assert source['publication_date'] is None
    assert source['effective_from'] is None
    assert source['retrieved_on']=='2026-12-02'
    assert source['verification_status']=='unverified'
    assert result['availability']['available_count']==0
    assert set(result['availability']['missing_source_ids'])=={'D01','D02','D03','D04','D05','T01'}


def test_catalogue_separates_booklets_and_links_and_detects_local_file(tmp_path):
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    (tmp_path/'synthetic.pdf').write_bytes(b'synthetic bytes, not a validated PDF')
    path=tmp_path/'metadata.xlsx'
    workbook(path,[['T01','(root)','synthetic.pdf','Synthetic','Synthetic','PDF','EN','Freeze date 02.12.2026','Test','n/a','02.12.2026'],
                   ['B1.1','booklets','example.jpg','Synthetic','Synthetic','JPG','DE','Reference date 05.12.2026','Test','n/a','03.12.2026'],
                   ['L01','Links only (no file)','–','Synthetic','Synthetic','Web','DE','Live','Test','https://example.invalid','02.12.2026']])
    result=inspect_pack_metadata(path,tmp_path)
    assert len(result['source_records'])==1
    assert len(result['booklet_records'])==1
    assert len(result['link_records'])==1
    assert result['availability']['available_count']==1
    assert result['availability']['files'][0]['checksum_sha256']
    assert result['availability']['files'][0]['verification_status']=='unverified'


def test_catalogue_formulas_and_duplicate_ids_are_reported(tmp_path):
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    path=tmp_path/'metadata.xlsx'
    row=['D01','(root)','synthetic.pdf','="unsafe computed title"','Synthetic','PDF','DE','Unknown','Test','n/a','02.12.2026']
    workbook(path,[row,row])
    result=inspect_pack_metadata(path,tmp_path)
    assert {'formula_requires_review','duplicate_source_id'}<={i['code'] for i in result['issues']}
    assert result['source_records']==[]


def test_catalogue_path_traversal_is_not_read(tmp_path):
    from backend.ingestion.pack_metadata import inspect_pack_metadata
    path=tmp_path/'metadata.xlsx'
    workbook(path,[['D01','../','outside.pdf','Synthetic','Synthetic','PDF','DE','Unknown','Test','n/a','02.12.2026']])
    result=inspect_pack_metadata(path,tmp_path)
    assert 'unsafe_path' in {i['code'] for i in result['issues']}
    assert result['availability']['available_count']==0
