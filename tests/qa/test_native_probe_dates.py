import json
import os
from pathlib import Path
import subprocess
import pytest


@pytest.mark.parametrize('error,allowed',[('RangeError',True),('TypeError',False)])
def test_native_probe_accepts_intentional_date_rejection_only(tmp_path,error,allowed):
    src=tmp_path/'src';src.mkdir()
    (src/'engine.js').write_text("module.exports={create:()=>({counter:()=>({assumptions:[],results:[{verdict:'NEED_INFO'}]})}),_util:{parseDate(){throw new "+error+"('synthetic')}}};")
    r=subprocess.run(['node','tests/alignment/native-probes.cjs'],env={**os.environ,'GSK_JS_ENGINE_ROOT':str(tmp_path)},capture_output=True,text=True)
    assert (r.returncode==0)==allowed
    if allowed:assert json.loads(r.stdout)['invalid_date_normalized'] is False
