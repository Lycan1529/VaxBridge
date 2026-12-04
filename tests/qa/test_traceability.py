import json
import pytest
from pathlib import Path
from scripts.validate_qa_framework import validate_framework

ROOT = Path(__file__).resolve().parents[2]


def test_framework_covers_every_original_case_without_claiming_pass():
    result = validate_framework(ROOT)
    assert result['fenrir_cases'] == 49
    assert result['supplementary_cases'] == 6
    assert result['clinical_approved'] == 0


def test_unknown_case_cannot_be_hidden(tmp_path):
    import shutil
    shutil.copytree(ROOT/'docs/qa', tmp_path/'docs/qa')
    mapping = tmp_path/'docs/qa/traceability.json'
    value = json.loads(mapping.read_text())
    value['cases'][0]['id'] = 'FAKE01'
    mapping.write_text(json.dumps(value))
    with pytest.raises(ValueError):
        validate_framework(tmp_path)


@pytest.mark.parametrize('mutation', ['priority', 'pass', 'path', 'symbol', 'original'])
def test_traceability_rejects_stale_or_misleading_mapping(tmp_path, mutation):
    import shutil
    shutil.copytree(ROOT/'docs/qa', tmp_path/'docs/qa')
    shutil.copytree(ROOT/'tests', tmp_path/'tests', ignore=shutil.ignore_patterns('__pycache__'))
    path = tmp_path/'docs/qa/traceability.json'
    mapping = json.loads(path.read_text())
    row = next(r for r in mapping['cases'] if r['engineering_tests'] and r['engineering_tests'][0]['path'].endswith('.py'))
    if mutation == 'priority':
        row['priority'] = 'P2'
    elif mutation == 'pass':
        row['execution_status'] = 'PASS'
    elif mutation == 'path':
        row['engineering_tests'][0]['path'] = 'tests/missing.py'
    elif mutation == 'symbol':
        row['engineering_tests'][0]['symbol'] = 'test_does_not_exist'
    else:
        (tmp_path/'docs/qa/SAFETY_TEST_MATRIX.md').write_text('changed requirements')
    path.write_text(json.dumps(mapping))
    with pytest.raises(ValueError):
        validate_framework(tmp_path)
