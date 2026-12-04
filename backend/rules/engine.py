"""Local fail-closed rules interface. Ships with NO active clinical/legal rules."""
from copy import deepcopy
from jsonschema import Draft202012Validator, FormatChecker
from jsonschema.exceptions import ValidationError
from backend.evidence.registry import PROVENANCE_FIELDS
from backend.rules.conditions import FIELDS, evaluate_condition
from backend.safety.policy import information_gaps, dimension_gaps
from scripts.validate_contracts import SCHEMAS, REGISTRY, validate_contract


def _unknown(reason,missing=()):
    return {'status':'unknown','reason':reason,'missing_information':sorted(set(missing)),'provenance':[]}


def _validate_context(context):
    # Structural validation permits unconfirmed entries so the safety result can expose them.
    Draft202012Validator(SCHEMAS['PatientContext'],registry=REGISTRY,
        format_checker=FormatChecker()).validate(context)


class Engine:
    def __init__(self,registry,rules=(),activated_rule_ids=(),rule_set_version='foundation-no-approved-rules'):
        self.registry=registry
        self.rules=deepcopy(list(rules))
        self.activated=frozenset(activated_rule_ids)
        self.rule_set_version=rule_set_version
        ids=set()
        for bundle in self.rules:
            try:
                if bundle['kind'] not in ('ClinicalRule','CantonalRule','InsuranceRule'): raise ValueError()
                rule=bundle['rule']; validate_contract(bundle['kind'],rule)
                if any(c['field'] not in FIELDS for c in rule['conditions']): raise ValueError()
                if rule['rule_id'] in ids: raise ValueError()
                ids.add(rule['rule_id'])
            except (KeyError,TypeError,ValueError,ValidationError) as exc:
                raise ValueError('invalid_rule') from None
        if not self.activated<=ids: raise ValueError('unknown_activation_id')

    def assess(self,context,vaccine_category):
        _validate_context(context)
        validate_contract('VaccineCategory',vaccine_category)
        gaps=information_gaps(context)
        day=context['assessment_date']
        trace={'schema_version':'1.0.0','trace_id':f"{context['context_id']}:{vaccine_category}:{day}:trace",
               'assessment_date':day,'rule_set_version':self.rule_set_version,'steps':[],'citations':[]}
        citations={}
        assessment={'schema_version':'1.0.0', 'assessment_id':f"{context['context_id']}:{vaccine_category}:{day}",
                    'context_id':context['context_id'],'assessment_date':day,'vaccine_category':vaccine_category}
        for field,dimension,kind,result_field in [
            ('clinical','clinical','ClinicalRule','outcome'),
            ('cantonal_permission','cantonal','CantonalRule','outcome'),
            ('medical_order','cantonal','CantonalRule','medical_order'),
            ('doctor_required','cantonal','CantonalRule','doctor_required'),
            ('insurance','insurance','InsuranceRule','outcome')]:
            decision,rule_ids,citation_ids=self._decide(context,vaccine_category,kind,result_field,dimension_gaps(gaps,dimension),citations)
            assessment[field]=decision
            trace['steps'].append({'step_id':field,'dimension':dimension,'input_fields':self._input_fields(kind),
                'evaluated_rule_ids':rule_ids,'citation_ids':citation_ids,'result':decision['status'],'reason':decision['reason']})
        assessment['safety']={'schema_version':'1.0.0',
            'decision':_unknown('INFORMATION_MISSING' if gaps else 'NO_VERIFIED_SAFETY_POLICY',gaps),
            'escalation_reasons':[]}
        trace['steps'].append({'step_id':'safety','dimension':'safety',
            'input_fields':['age_years','canton','pregnancy','risk_factors','vaccinations','vaccination_history_status'],
            'evaluated_rule_ids':[],'citation_ids':[],'result':'unknown','reason':assessment['safety']['decision']['reason']})
        trace['citations']=[citations[key] for key in sorted(citations)]
        assessment['follow_up_questions']=['PROVIDE:'+field for field in gaps]
        assessment['trace']=trace
        validate_contract('VaccinationAssessment',assessment)
        return assessment

    def _input_fields(self,kind):
        return sorted({c['field'] for b in self.rules if b['kind']==kind for c in b['rule']['conditions']})

    def _decide(self,context,category,kind,result_field,gaps,citations):
        if gaps: return _unknown('INFORMATION_MISSING',gaps),[],[]
        matches=[]; evaluated=[]; uncertain=False
        for bundle in self.rules:
            rule=bundle['rule']
            if bundle['kind']!=kind or rule['vaccine_category']!=category: continue
            if kind=='CantonalRule' and rule['canton']!=context['canton'].get('value'): continue
            if rule['rule_id'] not in self.activated: continue
            evaluated.append(rule['rule_id'])
            conditions=[evaluate_condition(c,context) for c in rule['conditions']]
            if False in conditions: continue
            if None in conditions:
                uncertain=True; continue
            evidence_ids=self.registry.supports(rule,context['assessment_date'])
            if not evidence_ids or rule['missing_information']:
                uncertain=True; continue
            matches.append((rule,evidence_ids))
        if uncertain: return _unknown('RULE_OR_EVIDENCE_UNVERIFIED', ['verified_applicable_rules']),evaluated,[]
        if not matches: return _unknown('NO_APPLICABLE_VERIFIED_RULE',['verified_applicable_rules']),evaluated,[]
        statuses={r[result_field] for r,_ in matches}
        citation_ids=sorted({key for _,keys in matches for key in keys})
        for key in citation_ids: citations[key]=self.registry.get(key)['citation']
        provenance=[{**{k:r[k] for k in PROVENANCE_FIELDS}, 'rule_id':r['rule_id'],
                     'reason':r['reason'],'missing_information':r['missing_information']} for r,_ in matches]
        if len(statuses)>1 or 'contradictory' in statuses:
            return {'status':'contradictory','reason':'CONFLICTING_VERIFIED_RULES',
                    'missing_information':['resolve_source_conflict'],'provenance':provenance},evaluated,citation_ids
        status=next(iter(statuses))
        reason=matches[0][0]['reason']
        if kind=='InsuranceRule' and context['assessment_date']>='2027-01-01' and any(r['source_id']=='D02' for r,_ in matches):
            reason='PROSPECTIVE_2027:'+reason
        return {'status':status,'reason':reason,'missing_information':[],'provenance':provenance},evaluated,citation_ids


def assess_request(engine,context,vaccine_category):
    """Proposed local adapter envelope; never exposes exception text or input values."""
    try:
        return {'ok':True,'assessment':engine.assess(context,vaccine_category)}
    except (ValidationError,ValueError,KeyError,TypeError):
        return {'ok':False,'error':{'code':'INVALID_INPUT','fields':[]}}
