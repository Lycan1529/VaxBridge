import pytest
from scripts.validate_contracts import validate_contract


def candidate():
    return {'schema_version': '1.0.0', 'event_id': 'synthetic-event',
            'vaccine_category': {'state': 'unknown', 'reason': 'Illegible'},
            'administered_on': {'state': 'missing', 'reason': 'Not extracted'},
            'product_name': {'state': 'unknown', 'reason': 'Illegible'},
            'confirmation_status': 'unconfirmed', 'origin': 'booklet_extraction'}


def test_extraction_cannot_self_confirm():
    extraction = {'schema_version': '1.0.0', 'extraction_id': 'synthetic-extraction',
                  'status': 'needs_review', 'entries': [{'entry_id': 'entry-1',
                  'candidate': candidate(), 'confidence': None,
                  'uncertain_fields': ['administered_on'], 'requires_pharmacist_review': True}],
                  'warnings': ['Synthetic only'], 'correction_required': True}
    validate_contract('BookletExtractionResult', extraction)
    extraction['entries'][0]['candidate']['confirmation_status'] = 'pharmacist_confirmed'
    with pytest.raises(ValueError, match='unconfirmed'):
        validate_contract('BookletExtractionResult', extraction)


def test_unconfirmed_extraction_cannot_enter_patient_context():
    context = {'schema_version': '1.0.0', 'context_id': 'synthetic',
               'assessment_date': '2026-12-05',
               'age_years': {'state': 'unknown', 'reason': 'Not entered'},
               'canton': {'state': 'unknown', 'reason': 'Not entered'},
               'pregnancy': {'state': 'unknown', 'reason': 'Not entered'},
               'risk_factors': {'state': 'unknown', 'reason': 'Not entered'},
               'vaccination_history_status': 'known', 'vaccinations': [candidate()]}
    with pytest.raises(ValueError, match='Unconfirmed'):
        validate_contract('PatientContext', context)
    context['vaccinations'][0]['confirmation_status'] = 'pharmacist_confirmed'
    context['vaccinations'][0]['origin'] = 'pharmacist_correction'
    validate_contract('PatientContext', context)
