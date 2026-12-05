from pathlib import Path
import subprocess
import uuid
import pytest


@pytest.mark.parametrize('runner',['run-private.mjs','run-controls.mjs'])
def test_private_runners_reject_dangling_output_symlink_before_reading_inputs(tmp_path,runner):
    root=Path(__file__).resolve().parents[2]
    folder=root/'data/processed'/('test-output-'+uuid.uuid4().hex);folder.mkdir()
    link=folder/'receipt.json';link.symlink_to(tmp_path/'outside.json')
    args=['node',str(root/'tests/demo'/runner),'missing-bundle','missing-cases']
    if runner=='run-controls.mjs':args.append('missing-oracle')
    try:
        r=subprocess.run([*args,str(link)],capture_output=True,text=True)
        assert r.returncode!=0
        assert 'Restricted output' in r.stderr
        assert not (tmp_path/'outside.json').exists()
    finally:
        link.unlink();folder.rmdir()
