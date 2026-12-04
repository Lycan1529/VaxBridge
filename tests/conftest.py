"""Synthetic unknown assessment; contains no medical recommendations."""
import pytest

@pytest.fixture
def assessment():
    def unknown():
        return {'status': 'unknown', 'reason': 'No verified rules loaded',
                'missing_information': ['verified_rules'], 'provenance': []}
    return {'schema_version': '1.0.0', 'assessment_id': 'synthetic-1',
            'context_id': 'synthetic-context', 'assessment_date': '2026-12-05',
            'vaccine_category': 'influenza', 'clinical': unknown(),
            'cantonal_permission': unknown(), 'medical_order': unknown(),
            'doctor_required': unknown(), 'insurance': unknown(),
            'safety': {'schema_version': '1.0.0', 'decision': unknown(),
                       'escalation_reasons': []}, 'follow_up_questions': ['Verify source rules'],
            'trace': {'schema_version': '1.0.0', 'trace_id': 'synthetic-trace',
                      'assessment_date': '2026-12-05', 'rule_set_version': 'none-loaded',
                      'steps': [{'step_id': 'clinical-1', 'dimension': 'clinical',
                                 'input_fields': [], 'evaluated_rule_ids': [],
                                 'citation_ids': [], 'result': 'unknown',
                                 'reason': 'No verified rules loaded'}], 'citations': []}}

@pytest.fixture
def provenance():
    return {'rule_id': 'SYNTHETIC-ONLY', 'source_id': 'D02',
            'supporting_passage': 'SYNTHETIC contract test; not source content',
            'document_version': 'synthetic', 'document_date': '2026-12-02',
            'locator': {'page': 1}, 'effective_from': '2027-01-01',
            'effective_until': None, 'verification_status': 'verified',
            'reason': 'Synthetic boundary test', 'missing_information': []}
