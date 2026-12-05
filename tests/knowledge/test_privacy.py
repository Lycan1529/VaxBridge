import json
import socket
import sys
import subprocess
import pytest


def test_guard_blocks_tracked_restricted_files_and_embedded_secrets(tmp_path):
    from scripts.check_privacy import tracked_violations
    subprocess.run(['git','init','-q',str(tmp_path)],check=True)
    (tmp_path/'data').mkdir(); (tmp_path/'data'/'rules.json').write_text('synthetic derived data')
    (tmp_path/'booklet.png').write_bytes(b'synthetic')
    (tmp_path/'.env').write_text('TOKEN=synthetic')
    (tmp_path/'config.py').write_text('API_KEY = "' + 'sk-' + 'a'*40 + '"')
    (tmp_path/'safe.py').write_text('answer = 42')
    subprocess.run(['git','-C',str(tmp_path),'add','.'],check=True)
    violations=tracked_violations(tmp_path)
    assert {v['path'] for v in violations}=={'data/rules.json','booklet.png','.env','config.py'}
    assert all('sk-abcdefgh' not in str(v) for v in violations)


def test_ingestion_and_engine_make_no_network_calls(tmp_path,monkeypatch):
    from backend.ingestion.documents import extract_pdf
    from backend.rules.engine import assess_request
    from tests.knowledge.test_ingestion import make_pdf, source_record
    from tests.knowledge.test_engine import make_engine, context
    def forbidden(*args,**kwargs): raise AssertionError('network attempted')
    monkeypatch.setattr(socket.socket,'connect',forbidden)
    monkeypatch.setattr(socket,'create_connection',forbidden)
    path=tmp_path/'synthetic.pdf'; make_pdf(path)
    assert extract_pdf(path,source_record())['passages']
    assert assess_request(make_engine(),context(),'influenza')['ok'] is True


def test_synthetic_cli_and_privacy_guard_are_executable():
    completed=subprocess.run([sys.executable,'-m','scripts.synthetic_assessment'],capture_output=True,text=True,check=True)
    payload=json.loads(completed.stdout)
    assert payload['ok'] is True
    assert payload['assessment']['clinical']['status']=='unknown'
    completed=subprocess.run([sys.executable,'-m','scripts.check_privacy'],capture_output=True,text=True,check=True)
    assert json.loads(completed.stdout)['status']=='pass'


@pytest.mark.parametrize('working_copy',['sanitized','deleted'])
def test_guard_checks_staged_secret_even_when_working_copy_is_clean(tmp_path,working_copy):
    from scripts.check_privacy import tracked_violations
    subprocess.run(['git','init','-q',str(tmp_path)],check=True)
    path=tmp_path/'config.py'; path.write_text('API_KEY = "synthetic-secret-value-123456"')
    subprocess.run(['git','-C',str(tmp_path),'add','config.py'],check=True)
    if working_copy=='sanitized': path.write_text('answer = 42')
    else: path.unlink()
    assert tracked_violations(tmp_path)==[{'path':'config.py','code':'potential_secret'}]


def test_only_the_explicitly_authorised_banner_bytes_are_permitted(tmp_path):
    from pathlib import Path
    from scripts.check_privacy import tracked_violations
    subprocess.run(['git','init','-q',str(tmp_path)],check=True)
    asset=tmp_path/'docs/assets/vaxbridge-hero-banner.png'
    asset.parent.mkdir(parents=True)
    approved=(Path(__file__).resolve().parents[2]/'docs/assets/vaxbridge-hero-banner.png').read_bytes()
    asset.write_bytes(approved)
    subprocess.run(['git','-C',str(tmp_path),'add','.'],check=True)
    assert tracked_violations(tmp_path)==[]
    asset.write_bytes(b'unapproved replacement')
    assert tracked_violations(tmp_path)==[{'path':'docs/assets/vaxbridge-hero-banner.png','code':'restricted_binary'}]
    subprocess.run(['git','-C',str(tmp_path),'add','.'],check=True)
    asset.write_bytes(approved)
    assert tracked_violations(tmp_path)==[{'path':'docs/assets/vaxbridge-hero-banner.png','code':'restricted_binary'}]
    asset.write_bytes(approved)
    (asset.parent/'other.png').write_bytes(approved)
    subprocess.run(['git','-C',str(tmp_path),'add','.'],check=True)
    assert tracked_violations(tmp_path)==[{'path':'docs/assets/other.png','code':'restricted_binary'}]


@pytest.mark.parametrize('name', ['01-homepage-dark.png', '02-homepage-light.png',
    '03-vaccination-booklet-scan.png', '04-vaccination-timeline.png', '07-future-vision.png'])
def test_reviewed_showcase_images_require_exact_path_and_staged_and_working_bytes(tmp_path, name):
    from pathlib import Path
    from scripts.check_privacy import tracked_violations
    subprocess.run(['git', 'init', '-q', str(tmp_path)], check=True)
    asset=tmp_path/'docs/screenshots'/name
    asset.parent.mkdir(parents=True)
    approved=(Path(__file__).resolve().parents[2]/'docs/screenshots'/name).read_bytes()
    asset.write_bytes(approved)
    subprocess.run(['git', '-C', str(tmp_path), 'add', '.'], check=True)
    assert tracked_violations(tmp_path)==[]
    asset.write_bytes(b'unreviewed replacement')
    assert tracked_violations(tmp_path)==[{'path': 'docs/screenshots/'+name, 'code': 'restricted_binary'}]
    subprocess.run(['git', '-C', str(tmp_path), 'add', '.'], check=True)
    asset.write_bytes(approved)
    assert tracked_violations(tmp_path)==[{'path': 'docs/screenshots/'+name, 'code': 'restricted_binary'}]
    subprocess.run(['git', '-C', str(tmp_path), 'add', '.'], check=True)
    (asset.parent/'unreviewed.png').write_bytes(approved)
    subprocess.run(['git', '-C', str(tmp_path), 'add', '.'], check=True)
    assert tracked_violations(tmp_path)==[{'path': 'docs/screenshots/unreviewed.png', 'code': 'restricted_binary'}]
