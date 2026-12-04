"""Offline validation only; this is not a clinical rule engine."""
from datetime import date
import json
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource
ROOT = Path(__file__).resolve().parents[1]
SCHEMAS = {p.stem.removesuffix('.schema'): json.loads(p.read_text())
           for p in (ROOT / 'schemas/v1').glob('*.schema.json')}
REGISTRY = Registry().with_resources((s['$id'], Resource.from_contents(s)) for s in SCHEMAS.values())

def _unique(items, key):
    if len({i[key] for i in items}) != len(items):
        raise ValueError(f'Duplicate {key}')

def _intervals(value):
    if isinstance(value, dict):
        if value.get('effective_until') and value.get('effective_from'):
            if value['effective_until'] <= value['effective_from']:
                raise ValueError('Effective interval must have positive length')
        for nested in value.values():
            _intervals(nested)
    elif isinstance(value, list):
        for nested in value:
            _intervals(nested)

def _active(record, assessment_date):
    if assessment_date < date.fromisoformat(record['effective_from']) or (
        record['effective_until'] and assessment_date >= date.fromisoformat(record['effective_until'])):
        raise ValueError('Evidence is outside its effective interval')
    if record['source_id'] == 'D02' and assessment_date < date(2027, 1, 1):
        raise ValueError('D02 cannot establish coverage before 2027-01-01')

def validate_contract(name, instance):
    Draft202012Validator(SCHEMAS[name], registry=REGISTRY, format_checker=FormatChecker()).validate(instance)
    _intervals(instance)
    if name == 'PatientContext':
        if any(e['confirmation_status'] != 'pharmacist_confirmed' for e in instance['vaccinations']):
            raise ValueError('Unconfirmed extraction cannot enter assessed history')
        _unique(instance['vaccinations'], 'event_id')
    if name == 'BookletExtractionResult':
        _unique(instance['entries'], 'entry_id')
        if any(e['candidate']['confirmation_status'] != 'unconfirmed' for e in instance['entries']):
            raise ValueError('Extraction candidates must remain unconfirmed')
    if name in ('CalculationTrace', 'VaccinationAssessment'):
        trace = instance if name == 'CalculationTrace' else instance['trace']
        _unique(trace['steps'], 'step_id')
        _unique(trace['citations'], 'citation_id')
        citations = {c['citation_id']: c for c in trace['citations']}
        for step in trace['steps']:
            if not set(step['citation_ids']) <= citations.keys():
                raise ValueError('Trace references missing citation')
        if name == 'VaccinationAssessment':
            if trace['assessment_date'] != instance['assessment_date']:
                raise ValueError('Trace and assessment dates differ')
            assessment_date = date.fromisoformat(instance['assessment_date'])
            dimensions = {'clinical':'clinical', 'cantonal_permission':'cantonal',
                          'medical_order':'cantonal', 'doctor_required':'cantonal',
                          'insurance':'insurance', 'safety':'safety'}
            for field, dimension in dimensions.items():
                decision = instance[field]['decision'] if field == 'safety' else instance[field]
                for provenance in decision['provenance']:
                    _active(provenance, assessment_date)
                    matches = {c['citation_id'] for c in citations.values() if all(
                        c[k] == provenance[k] for k in ('source_id','supporting_passage',
                        'document_version','document_date','locator','effective_from',
                        'effective_until','verification_status'))}
                    if not any(s['dimension'] == dimension and provenance['rule_id'] in s['evaluated_rule_ids']
                               and matches.intersection(s['citation_ids']) for s in trace['steps']):
                        raise ValueError('Decision provenance is absent from its trace dimension')
    return instance

def validate_explanation(explanation, assessment):
    """Linkage checks do not replace human review of medical/translation meaning."""
    validate_contract('PatientExplanation', explanation)
    validate_contract('VaccinationAssessment', assessment)
    if explanation['assessment_id'] != assessment['assessment_id']:
        raise ValueError('Explanation must refer to the same assessment')
    steps = {s['step_id']: s for s in assessment['trace']['steps']}
    dimensions = {'cantonal_permission':'cantonal', 'medical_order':'cantonal', 'doctor_required':'cantonal'}
    for statement in explanation['statements']:
        for step_id in statement['trace_step_ids']:
            if step_id not in steps or steps[step_id]['dimension'] != dimensions.get(statement['dimension'], statement['dimension']):
                raise ValueError('Explanation references missing or mismatched trace step')
    return explanation

if __name__ == '__main__':
    assert len(SCHEMAS) == 12, 'Expected twelve contracts'
    def check_refs(value):
        if isinstance(value, dict):
            if '$ref' in value:
                REGISTRY.resolver().lookup(value['$ref'])
            for nested in value.values():
                check_refs(nested)
        elif isinstance(value, list):
            for nested in value:
                check_refs(nested)
    for schema in SCHEMAS.values():
        Draft202012Validator.check_schema(schema)
        check_refs(schema)
    print('Validated 12 schemas and all local references (offline).')
