import json
import subprocess


def test_activation_and_confirmation_adversarial_properties():
    result = subprocess.run(['node', 'tests/qa/adapter-adversarial.mjs'], capture_output=True, text=True, check=True)
    receipt = json.loads(result.stdout)
    assert receipt['clinical_approved'] == 0
    assert receipt['engineering_cases'] == [{'id': 'QA-X02', 'status': 'PASS'}, {'id': 'QA-X03', 'status': 'PASS'}]
