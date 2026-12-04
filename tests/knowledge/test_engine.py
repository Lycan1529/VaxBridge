"""Token-only rule fixtures test mechanics, never canton-specific legal claims."""
from copy import deepcopy
import pytest
from tests.knowledge.test_registry import evidence_record

CANTONS='AG AI AR BE BL BS FR GE GL GR JU LU NE NW OW SG SH SO SZ TG TI UR VD VS ZG ZH'.split()
VACCINES=['influenza','covid_19','tbe','herpes_zoster','dtp_polio_booster','pneumococcal','meningococcal','rsv']


def context(canton='ZH', day='2026-12-05'):
    return {'schema_version':'1.0.0','context_id':'SYNTHETIC-CONTEXT', 'assessment_date':day,
            'age_years':{'state':'known','value':40}, 'canton':{'state':'known','value':canton},
            'pregnancy':{'state':'known','value':False}, 'risk_factors':{'state':'known','value':[]},
            'vaccination_history_status':'known','vaccinations':[]}


def rule_bundle(kind='CantonalRule', canton='ZH', outcome='permitted', source='D01', start='2026-01-01'):
    item=evidence_record(); item['citation']['source_id']=source; item['citation']['effective_from']=start
    rule={k:v for k,v in item['citation'].items() if k not in ('schema_version','citation_id')}
    rule.update(schema_version='1.0.0',rule_id='SYNTHETIC-R1',vaccine_category='influenza',
                reason='SYNTHETIC_TOKEN_MATCH',missing_information=[],outcome=outcome,
                conditions=[{'field':'age_years','operator':'greater_than_or_equal','value':0}])
    if kind=='CantonalRule': rule.update(canton=canton,medical_order='unknown',doctor_required='unknown')
    return item,{'kind':kind,'rule':rule}


def make_engine(item=None,bundle=None,activate=False):
    from backend.evidence.registry import EvidenceRegistry
    from backend.rules.engine import Engine
    return Engine(EvidenceRegistry([item] if item else []),[bundle] if bundle else [],
                  ['SYNTHETIC-R1'] if activate else [])


@pytest.mark.parametrize('canton',CANTONS)
@pytest.mark.parametrize('vaccine',VACCINES)
def test_all_208_empty_lookups_are_unknown_and_schema_compatible(canton,vaccine):
    from scripts.validate_contracts import validate_contract
    assessment=make_engine().assess(context(canton),vaccine)
    validate_contract('VaccinationAssessment',assessment)
    for dimension in ['clinical','cantonal_permission','insurance','medical_order','doctor_required']:
        assert assessment[dimension]['status']=='unknown'
    assert assessment['safety']['decision']['status']=='unknown'


def test_reviewed_rules_need_explicit_activation():
    item,bundle=rule_bundle()
    assert make_engine(item,bundle).assess(context(),'influenza')['cantonal_permission']['status']=='unknown'
    assert make_engine(item,bundle,True).assess(context(),'influenza')['cantonal_permission']['status']=='permitted'
    item['citation']['verification_status']='unverified'
    assert make_engine(item,bundle,True).assess(context(),'influenza')['cantonal_permission']['status']=='unknown'


def test_unknown_context_never_matches_negative_boolean():
    item,bundle=rule_bundle(); bundle['rule']['conditions']=[{'field':'pregnancy','operator':'equals','value':False}]
    c=context(); c['pregnancy']={'state':'unknown','reason':'Not entered'}
    a=make_engine(item,bundle,True).assess(c,'influenza')
    assert a['cantonal_permission']['status']=='unknown'
    assert 'pregnancy' in a['safety']['decision']['missing_information']


@pytest.mark.parametrize('field',['age_years','canton','risk_factors'])
def test_missing_key_information_fails_closed(field):
    item,bundle=rule_bundle(); c=context(); c[field]={'state':'missing','reason':'Not entered'}
    a=make_engine(item,bundle,True).assess(c,'influenza')
    assert a['cantonal_permission']['status']=='unknown'
    assert field in a['safety']['decision']['missing_information']


def test_contradictory_and_unconfirmed_history_is_not_assumed_negative():
    item,bundle=rule_bundle(); c=context(); c['vaccination_history_status']='contradictory'
    a=make_engine(item,bundle,True).assess(c,'influenza')
    assert a['cantonal_permission']['status']=='unknown'
    c=context(); c['vaccinations']=[{'schema_version':'1.0.0','event_id':'SYNTHETIC-EVENT',
        'vaccine_category':{'state':'known','value':'influenza'}, 'administered_on':{'state':'missing','reason':'Illegible'},
        'product_name':{'state':'unknown','reason':'Illegible'},'confirmation_status':'unconfirmed','origin':'booklet_extraction'}]
    a=make_engine(item,bundle,True).assess(c,'influenza')
    assert {'vaccinations.administered_on','vaccinations.confirmation_status'}<=set(a['safety']['decision']['missing_information'])
    assert a['cantonal_permission']['status']=='unknown'


def test_ne_source_conflict_returns_contradictory_without_legal_guess():
    from backend.evidence.registry import EvidenceRegistry
    from backend.rules.engine import Engine
    item,bundle=rule_bundle(canton='NE'); other=deepcopy(bundle); other_item=deepcopy(item)
    other['rule']['rule_id']='SYNTHETIC-R2'; other['rule']['outcome']='not_permitted'
    other_item['citation']['citation_id']='SYNTHETIC-E2'; other_item['related_rule_ids']=['SYNTHETIC-R2']
    engine=Engine(EvidenceRegistry([item,other_item]),[bundle,other],['SYNTHETIC-R1','SYNTHETIC-R2'])
    a=engine.assess(context('NE'),'influenza')
    assert a['cantonal_permission']['status']=='contradictory'
    assert a['cantonal_permission']['reason']=='CONFLICTING_VERIFIED_RULES'


@pytest.mark.parametrize('canton',['GR','VD'])
def test_synthetic_follow_up_conditions_do_not_invent_first_dose_permission(canton):
    item,bundle=rule_bundle(canton=canton)
    # Synthetic membership predicate is NOT a claim about this canton's real law.
    bundle['rule']['conditions']=[{'field':'vaccinated_categories','operator':'contains','value':'influenza'}]
    a=make_engine(item,bundle,True).assess(context(canton),'influenza')
    assert a['cantonal_permission']['status']=='unknown'
    assert a['cantonal_permission']['reason']=='NO_APPLICABLE_VERIFIED_RULE'


def test_zh_synthetic_general_exclusion_is_respected():
    item,bundle=rule_bundle(canton='ZH')
    bundle['rule']['conditions']=[{'field':'risk_factors','operator':'equals','value':['SYNTHETIC_ALLOWED_TOKEN']}]
    c=context(); c['risk_factors']['value']=['SYNTHETIC_BLOCKING_TOKEN']
    assert make_engine(item,bundle,True).assess(c,'influenza')['cantonal_permission']['status']=='unknown'


@pytest.mark.parametrize('canton',['NE','GR','VD','ZH'])
def test_incomplete_primary_verification_never_confirms_permission(canton):
    item,bundle=rule_bundle(canton=canton); item['source_kind']='secondary'
    assert make_engine(item,bundle,True).assess(context(canton),'influenza')['cantonal_permission']['status']=='unknown'


def test_insurance_2027_is_prospective_and_independent():
    item,bundle=rule_bundle(kind='InsuranceRule',outcome='covered',source='D02',start='2027-01-01')
    engine=make_engine(item,bundle,True)
    december=engine.assess(context(day='2026-12-31'),'influenza')
    january=engine.assess(context(day='2027-01-01'),'influenza')
    assert december['insurance']['status']=='unknown'
    assert january['insurance']['status']=='covered'
    assert january['clinical']['status']=='unknown'
    assert january['cantonal_permission']['status']=='unknown'
    assert january['insurance']['reason']=='PROSPECTIVE_2027:SYNTHETIC_TOKEN_MATCH'


def test_medical_order_is_separate():
    item,bundle=rule_bundle(); bundle['rule']['medical_order']='required'
    a=make_engine(item,bundle,True).assess(context(),'influenza')
    assert a['medical_order']['status']=='required'
    assert a['cantonal_permission']['status']=='permitted'
    assert a['insurance']['status']=='unknown'


def test_bad_input_adapter_does_not_echo_patient_values(capsys,caplog):
    from backend.rules.engine import assess_request
    secret='DO-NOT-LOG-SYNTHETIC-PATIENT'
    result=assess_request(make_engine(),{'context_id':secret},'unsupported')
    assert result=={'ok':False,'error':{'code':'INVALID_INPUT','fields':[]}}
    assert secret not in str(result)+capsys.readouterr().out+caplog.text


def test_boolean_condition_does_not_match_number_zero():
    item,bundle=rule_bundle()
    bundle['rule']['conditions']=[{'field':'pregnancy','operator':'equals','value':0}]
    assert make_engine(item,bundle,True).assess(context(),'influenza')['cantonal_permission']['status']=='unknown'


def test_future_vaccination_and_duplicate_records_block_permission():
    item,bundle=rule_bundle(); c=context()
    event={'schema_version':'1.0.0','event_id':'SYNTHETIC-ONLY',
           'vaccine_category':{'state':'known','value':'influenza'},
           'administered_on':{'state':'known','value':'2027-01-01'},
           'product_name':{'state':'unknown','reason':'Not relevant'},
           'confirmation_status':'pharmacist_confirmed','origin':'structured_input'}
    c['vaccinations']=[event,deepcopy(event)]
    a=make_engine(item,bundle,True).assess(c,'influenza')
    assert {'vaccinations.future_date','vaccinations.duplicate_event_id'}<=set(a['safety']['decision']['missing_information'])
    assert a['cantonal_permission']['status']=='unknown'
