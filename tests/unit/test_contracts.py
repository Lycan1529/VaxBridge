import pytest
from jsonschema import ValidationError
from scripts.validate_contracts import SCHEMAS, validate_contract

def test_exactly_twelve_contracts():
    assert len(SCHEMAS) == 12

def test_eight_categories():
    assert len(SCHEMAS['VaccineCategory']['enum']) == 8
    for category in SCHEMAS['VaccineCategory']['enum']:
        validate_contract('VaccineCategory', category)

def test_all_26_cantons_supported():
    cantons = SCHEMAS['CantonalRule']['properties']['canton']['enum']
    assert len(set(cantons)) == 26
    assert len(cantons) * len(SCHEMAS['VaccineCategory']['enum']) == 208
    # Structural support only; this is not evidence that 208 clinical rules exist.

def test_unknown_assessment_valid(assessment):
    validate_contract('VaccinationAssessment', assessment)

@pytest.mark.parametrize('field,value', [('vaccine_category','invented'),
                                        ('assessment_date','2026-02-30'),
                                        ('schema_version','2.0.0')])
def test_invalid_inputs_rejected(assessment, field, value):
    assessment[field] = value
    with pytest.raises(ValidationError):
        validate_contract('VaccinationAssessment', assessment)

def test_extra_fields_rejected(assessment):
    assessment['patient_name'] = 'Synthetic'
    with pytest.raises(ValidationError):
        validate_contract('VaccinationAssessment', assessment)

def test_unknown_is_not_false():
    context = {'schema_version': '1.0.0', 'context_id': 'synthetic',
               'assessment_date': '2026-12-05', 'age_years': {'state': 'missing','reason': 'Not entered'},
               'canton': {'state': 'unknown','reason': 'Not established'},
               'pregnancy': {'state': 'known','value': False},
               'risk_factors': {'state': 'contradictory','reason': 'Conflicting answers'},
               'vaccination_history_status': 'unknown','vaccinations': []}
    validate_contract('PatientContext', context)
    context['pregnancy'] = {'state': 'unknown','value': False}
    with pytest.raises(ValidationError):
        validate_contract('PatientContext', context)
