"""Preflight integrity is not RT execution or clinical approval."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import pytest
from scripts.prepare_runtime_review import validate_audit_map, prepare_review, REQUIRED_RUNTIME_FILES

ROOT=Path(__file__).resolve().parents[2]


def test_audit_map_preserves_exact_independent_ledger():
    assert validate_audit_map(ROOT)['ledger']=={'PASS':0,'FAIL':0,'BLOCKED':2,'NOT RUN':11}


def test_audit_map_rejects_claimed_execution(tmp_path):
    import shutil
    shutil.copytree(ROOT/'docs/qa',tmp_path/'docs/qa')
    p=tmp_path/'docs/qa/runtime-audit-map.json';r=json.loads(p.read_text());r['cases'][0]['baseline_state']='PASS';p.write_text(json.dumps(r))
    with pytest.raises(ValueError):validate_audit_map(tmp_path)


@pytest.fixture
def target(tmp_path):
    root=tmp_path/'runtime';root.mkdir()
    for name in REQUIRED_RUNTIME_FILES:
        p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text('SYNTHETIC FILE IDENTITY ONLY')
    subprocess.run(['git','init','-q',str(root)],check=True)
    subprocess.run(['git','-C',str(root),'add','.'],check=True)
    subprocess.run(['git','-C',str(root),'-c','user.name=QA','-c','user.email=qa@example.invalid','commit','-qm','synthetic'],check=True)
    rev=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
    pack=tmp_path/'pack';pack.mkdir();sources={}
    for sid in ['D01','D02','D03','D04','D05','T01']:
        p=pack/(sid+'.txt');p.write_text('SYNTHETIC '+sid);sources[sid]={'path':p.name,'sha256':sha256(p.read_bytes()).hexdigest()}
    return root,rev,pack,sources


def test_preflight_never_promotes_rt_cases_even_with_matching_identity(target):
    root,rev,pack,sources=target
    result=prepare_review(root,rev,pack,sources,corrected_target=True)
    assert result['preflight']=='READY_FOR_INDEPENDENT_EXECUTION'
    assert result['rt_ledger']=={'PASS':0,'FAIL':0,'BLOCKED':2,'NOT RUN':11}
    assert result['rt_cases_executed']==0
    assert result['clinical_approved']==0


@pytest.mark.parametrize('fault',['wrong_revision','dirty','missing_adapter','source_mismatch','source_escape','not_corrected'])
def test_preflight_blocks_missing_or_manipulated_prerequisites(target,fault,tmp_path):
    root,rev,pack,sources=target
    if fault=='wrong_revision':rev='0'*40
    if fault=='dirty':(root/REQUIRED_RUNTIME_FILES[0]).write_text('changed')
    if fault=='missing_adapter':(root/'integration/js-v1-adapter.mjs').unlink()
    if fault=='source_mismatch':sources['D01']['sha256']='0'*64
    if fault=='source_escape':sources['D01']['path']='../outside.txt'
    r=prepare_review(root,rev,pack,sources,corrected_target=fault!='not_corrected')
    assert r['preflight']=='BLOCKED'
    assert r['rt_cases_executed']==0
    assert r['rt_ledger']=={'PASS':0,'FAIL':0,'BLOCKED':2,'NOT RUN':11}


def test_map_cli_reports_no_execution():
    r=subprocess.run([sys.executable,'-m','scripts.prepare_runtime_review','--check-map'],capture_output=True,text=True,check=True)
    assert json.loads(r.stdout)=={'rt_ledger':{'PASS':0,'FAIL':0,'BLOCKED':2,'NOT RUN':11},'rt_cases_executed':0}
