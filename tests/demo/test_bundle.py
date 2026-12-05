from hashlib import sha256
import json
from pathlib import Path
import pytest
from scripts.build_demo_bundle import build


@pytest.mark.parametrize('field,value',[('source_id','D05'),('checksum_sha256','0'*64),('document_version','old-edition')])
def test_cached_page_cannot_inherit_current_source_identity(tmp_path,monkeypatch,field,value):
    root=tmp_path/'runtime';pack=tmp_path/'pack';pack.mkdir();sources=[]
    for sid in ['D01','D02','D03','D04','D05','T01']:
        file=pack/(sid+'.txt');file.write_text('SYNTHETIC '+sid)
        sources.append({'source_id':sid,'local_filename':file.name,'checksum_sha256':sha256(file.read_bytes()).hexdigest(),'document_version':'current-edition','title':'SYNTHETIC'})
    for name,text in {'engine/src/engine.js':'SYNTHETIC','engine/data/rules.json':json.dumps({'meta':{'version':'S'}}),'engine/data/cantons.json':'{"cantons":{}}','engine/data/products.json':'{}'}.items():
        p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
    revision='c'*40
    monkeypatch.setattr('scripts.build_demo_bundle.subprocess.check_output',lambda args,**kw:revision if kw.get('text') else b'')
    metadata=dict(sources[0]);metadata[field]=value
    ingestion={'inventory':{'sources':sources},'documents':[{'passages':[{'source_id':'D01','page':1,'text':'SYNTHETIC page','metadata':metadata}]}],'cantonal':{'normalized_rules':[]}}
    plan={'citations':{'C':{'source_id':'D01','page':1,'dimension_roles':['clinical'],'review_status':'source_supported_demo'}}}
    with pytest.raises(ValueError,match='Cached extraction identity'):
        build(root,revision,pack,ingestion,plan)


def test_cantonal_age_binding_rejects_same_permission_with_different_age(tmp_path, monkeypatch):
    root=tmp_path/'runtime';pack=tmp_path/'pack';pack.mkdir();sources=[]
    for sid in ['D01','D02','D03','D04','D05','T01']:
        file=pack/(sid+'.txt');file.write_text('SYNTHETIC '+sid)
        sources.append({'source_id':sid,'local_filename':file.name,'checksum_sha256':sha256(file.read_bytes()).hexdigest(),'document_version':'S','title':'SYNTHETIC'})
    for name,text in {'engine/src/engine.js':'SYNTHETIC','engine/data/rules.json':'{"meta":{"version":"S"}}','engine/data/cantons.json':'{"cantons":{"ZH":{"vaccines":{"tbe":{"status":"allowed","minAge":16}}}}}','engine/data/products.json':'{}'}.items():
        p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
    revision='c'*40
    monkeypatch.setattr('scripts.build_demo_bundle.subprocess.check_output',lambda args,**kw:revision if kw.get('text') else b'')
    row={'canton':'ZH','vaccine_category':'tbe','declared_permission_wording':'Allowed','minimum_age':18,'dose_restriction':'any'}
    ingestion={'inventory':{'sources':sources},'documents':[],'cantonal':{'normalized_rules':[row]}}
    with pytest.raises(ValueError,match='Runtime/table age mismatch'):
        build(root,revision,pack,ingestion,{'citations':{}})
