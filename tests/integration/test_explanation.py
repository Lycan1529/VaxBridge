import pytest
from scripts.validate_contracts import validate_explanation

@pytest.mark.parametrize('language', ['de', 'fr'])
def test_both_languages_link_to_same_assessment(assessment, language):
    explanation = {'schema_version': '1.0.0', 'assessment_id': assessment['assessment_id'],
                   'language': language, 'summary': 'Synthetic unvalidated text',
                   'statements': [{'dimension': 'clinical', 'text': 'Synthetic uncertainty',
                                   'trace_step_ids': ['clinical-1']}],
                   'uncertainties': ['No rules loaded'], 'validation_status': 'draft'}
    validate_explanation(explanation, assessment)
    explanation['assessment_id'] = 'different'
    with pytest.raises(ValueError, match='same assessment'):
        validate_explanation(explanation, assessment)
