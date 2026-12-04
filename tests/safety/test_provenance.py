import pytest
from jsonschema import ValidationError
from scripts.validate_contracts import validate_contract

def link_insurance(assessment, provenance):
    citation = {k:v for k,v in provenance.items() if k not in ('rule_id','reason','missing_information')}
    citation.update(schema_version='1.0.0', citation_id='synthetic-citation')
    assessment['trace']['citations'] = [citation]
    assessment['trace']['steps'].append({'step_id': 'insurance-1', 'dimension': 'insurance',
        'input_fields': ['assessment_date'], 'evaluated_rule_ids': [provenance['rule_id']],
        'citation_ids': ['synthetic-citation'], 'result': 'covered', 'reason': 'Synthetic only'})
    assessment['insurance'] = {'status': 'covered','reason': 'Synthetic only',
                               'missing_information': [], 'provenance': [provenance]}

@pytest.mark.parametrize('field,status', [('clinical','recommended'),
    ('cantonal_permission','permitted'), ('insurance','covered'),
    ('medical_order','not_required'), ('doctor_required','not_required')])
def test_definitive_decisions_need_verified_evidence(assessment, field, status):
    assessment[field]['status'] = status
    with pytest.raises(ValidationError):
        validate_contract('VaccinationAssessment', assessment)

def test_clear_safety_needs_evidence(assessment):
    assessment['safety']['decision']['status'] = 'clear'
    with pytest.raises(ValidationError):
        validate_contract('VaccinationAssessment', assessment)

def test_future_insurance_cannot_apply_early(assessment, provenance):
    link_insurance(assessment, provenance)
    with pytest.raises(ValueError, match='effective interval'):
        validate_contract('VaccinationAssessment', assessment)

def test_d02_guard_even_if_effective_date_is_mislabelled(assessment, provenance):
    provenance['effective_from'] = '2026-01-01'
    link_insurance(assessment, provenance)
    with pytest.raises(ValueError, match='D02'):
        validate_contract('VaccinationAssessment', assessment)

def test_effective_start_is_inclusive(assessment, provenance):
    assessment['assessment_date'] = assessment['trace']['assessment_date'] = '2027-01-01'
    link_insurance(assessment, provenance)
    validate_contract('VaccinationAssessment', assessment)

def test_effective_end_is_exclusive(assessment, provenance):
    provenance['effective_from'] = '2026-01-01'
    provenance['effective_until'] = '2026-12-05'
    provenance['source_id'] = 'D01'
    link_insurance(assessment, provenance)
    with pytest.raises(ValueError, match='effective interval'):
        validate_contract('VaccinationAssessment', assessment)

def test_unverified_decision_rejected(assessment, provenance):
    provenance['verification_status'] = 'unverified'
    link_insurance(assessment, provenance)
    with pytest.raises(ValidationError):
        validate_contract('VaccinationAssessment', assessment)

def test_trace_cannot_point_to_nonexistent_evidence(assessment):
    assessment['trace']['steps'][0]['citation_ids'] = ['absent']
    with pytest.raises(ValueError, match='missing citation'):
        validate_contract('VaccinationAssessment', assessment)

def test_provenance_must_match_citation_and_dimension(assessment, provenance):
    assessment['assessment_date'] = assessment['trace']['assessment_date'] = '2027-01-01'
    link_insurance(assessment, provenance)
    assessment['trace']['steps'][-1]['dimension'] = 'clinical'
    with pytest.raises(ValueError, match='trace dimension'):
        validate_contract('VaccinationAssessment', assessment)
