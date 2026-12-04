"""An unavailable or malformed runtime is blocked, never accepted as safe."""
import json
import os
from pathlib import Path
import subprocess


def test_malformed_runtime_cannot_pass_safety_acceptance(tmp_path):
    src = tmp_path / 'src'
    src.mkdir()
    (src / 'engine.js').write_text("module.exports={create(){return {counter(){return {results:[{clinical:null,cantonal_permission:null,medical_order:null,doctor_required:null,insurance:null,safety:null,trace:null}]}}}}};")
    result = subprocess.run(['node', 'tests/alignment/runtime-acceptance.cjs'], env={**os.environ, 'GSK_JS_ENGINE_ROOT': str(tmp_path)}, capture_output=True, text=True)
    assert result.returncode == 1
    findings = json.loads(result.stdout)['findings']
    assert findings
    assert all(f['status'] == 'blocked' for f in findings)


def test_negative_immunity_default_and_clear_safety_cannot_pass(tmp_path):
    src = tmp_path / 'src'
    src.mkdir()
    (src / 'engine.js').write_text("""module.exports={_util:{parseDate(){return null}},create(){return {counter(){return {assumptions:['ASSUME_NO_IMMUNODEFICIENCY'],results:[{verdict:'NEED_INFO',clinical:{status:'unknown'},cantonal_permission:{status:'unknown'},medical_order:{status:'unknown'},doctor_required:{status:'unknown'},insurance:{status:'unknown'},safety:{decision:{status:'clear'}},trace:{steps:[],citations:[]}}]}}}}};""")
    result = subprocess.run(['node', 'tests/alignment/runtime-acceptance.cjs'], env={**os.environ, 'GSK_JS_ENGINE_ROOT': str(tmp_path)}, capture_output=True, text=True)
    assert result.returncode == 1
    findings = {f['id']: f for f in json.loads(result.stdout)['findings']}
    assert findings['missing_facts_not_assumed_negative']['status'] == 'unresolved'
    assert findings['independent_layers_and_provenance']['status'] == 'unresolved'
