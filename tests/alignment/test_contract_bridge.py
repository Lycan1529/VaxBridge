import json
import os
from pathlib import Path
import subprocess
import pytest
from scripts.validate_contracts import validate_contract
from tests.knowledge.test_engine import make_engine, context
ROOT=Path(__file__).resolve().parents[2]


@pytest.fixture(scope='module')
def bridge():
    result=subprocess.run(['node','tests/alignment/adapter.mjs'],cwd=ROOT,check=True,capture_output=True,text=True)
    return json.loads(result.stdout)


def test_js_outputs_satisfy_the_unchanged_python_contract_authority(bridge):
    for field,name in [('assessment','VaccinationAssessment'),('missing','VaccinationAssessment'),
                       ('extraction','BookletExtractionResult'),('citation','EvidenceCitation')]:
        validate_contract(name,bridge[field])
    validate_contract('CalculationTrace',bridge['assessment']['trace'])
    validate_contract('SafetyDecision',bridge['assessment']['safety'])


def test_reference_and_js_adapter_fail_closed_without_clinical_review(bridge):
    reference=make_engine().assess(context(),'influenza')
    for field in ['clinical','cantonal_permission','medical_order','doctor_required','insurance']:
        assert reference[field]['status']==bridge['assessment'][field]['status']=='unknown'
    assert bridge['citation']['verification_status']=='unverified'
    assert bridge['extraction']['entries'][0]['candidate']['confirmation_status']=='unconfirmed'


def test_pinned_native_safety_violations_are_quarantined_by_adapter(bridge):
    engine_root=os.environ.get('GSK_JS_ENGINE_ROOT','/tmp/gsk-js-runtime/engine')
    if not (Path(engine_root)/'src/engine.js').is_file():pytest.skip('Pinned native reference checkout is required')
    result=subprocess.run(['node','tests/alignment/native-probes.cjs'],cwd=ROOT,
        env={**os.environ,'GSK_JS_ENGINE_ROOT':str(Path(engine_root).resolve())},check=True,capture_output=True,text=True)
    observed=json.loads(result.stdout)
    # These are observations, not expected defects: a corrected parser must not break the harness.
    assert set(observed)=={'missing_facts_assumed_negative','unverified_conflicting_data_actionable','future_unconfirmed_history_actionable','invalid_date_normalized','no_rule_activation_interface'}
    assert all(type(value) is bool for value in observed.values())
    # Release acceptance is independently exercised by runtime-acceptance.cjs and RT receipts.
    assert bridge['assessment']['clinical']['status']=='unknown'
    assert bridge['assessment']['insurance']['status']=='unknown'
    # This records current defects, not clinical correctness or release acceptance.


@pytest.mark.parametrize('category',['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv'])
def test_all_eight_categories_remain_schema_compatible_and_unknown(bridge,category):
    assessment=bridge['coverage'][category]
    validate_contract('VaccinationAssessment',assessment)
    assert assessment['vaccine_category']==category
    assert assessment['clinical']['status']=='unknown'
    assert assessment['cantonal_permission']['status']=='unknown'
    assert assessment['insurance']['status']=='unknown'
