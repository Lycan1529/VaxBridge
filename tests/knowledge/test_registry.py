from copy import deepcopy
import pytest


def evidence_record():
    return {'citation': {'schema_version':'1.0.0','citation_id':'SYNTHETIC-E1','source_id':'D01',
            'supporting_passage':'SYNTHETIC ONLY: blue token follows green token',
            'document_version':'synthetic-v1','document_date':'2026-12-02',
            'locator':{'page':1},'effective_from':'2026-01-01','effective_until':None,
            'verification_status':'verified'},
            'document_title':'Synthetic token rules, not clinical evidence',
            'original_url':'https://example.invalid/synthetic','source_kind':'primary',
            'related_rule_ids':['SYNTHETIC-R1']}


def test_lookup_search_and_defensive_copy():
    from backend.evidence.registry import EvidenceRegistry
    item=evidence_record(); registry=EvidenceRegistry([item])
    assert registry.get('SYNTHETIC-E1')['citation']['source_id']=='D01'
    assert registry.search('BLUE token')[0]['citation']['citation_id']=='SYNTHETIC-E1'
    assert registry.search('absent')==[]
    item['citation']['verification_status']='unverified'
    copy=registry.get('SYNTHETIC-E1'); copy['citation']['verification_status']='rejected'
    assert registry.get('SYNTHETIC-E1',verified_only=True) is not None
    assert registry.get('absent') is None


def test_duplicate_and_unverified_evidence():
    from backend.evidence.registry import EvidenceRegistry
    item=evidence_record()
    with pytest.raises(ValueError,match='duplicate'):
        EvidenceRegistry([item,item])
    item['citation']['verification_status']='unverified'
    assert EvidenceRegistry([item]).get('SYNTHETIC-E1',verified_only=True) is None


def test_support_requires_exact_passage_primary_and_related_rule():
    from backend.evidence.registry import EvidenceRegistry
    item=evidence_record()
    rule={k:v for k,v in item['citation'].items() if k not in ('schema_version','citation_id')}
    rule['rule_id']='SYNTHETIC-R1'
    assert EvidenceRegistry([item]).supports(rule,'2026-12-05')==['SYNTHETIC-E1']
    rule['supporting_passage']='invented'
    assert EvidenceRegistry([item]).supports(rule,'2026-12-05')==[]
    rule['supporting_passage']=item['citation']['supporting_passage']
    item['source_kind']='secondary'
    assert EvidenceRegistry([item]).supports(rule,'2026-12-05')==[]


def test_future_and_expired_evidence_not_active():
    from backend.evidence.registry import EvidenceRegistry
    item=evidence_record(); item['citation']['source_id']='D02'
    item['citation']['effective_from']='2027-01-01'; item['citation']['effective_until']='2028-01-01'
    rule={k:v for k,v in item['citation'].items() if k not in ('schema_version','citation_id')}
    rule['rule_id']='SYNTHETIC-R1'; registry=EvidenceRegistry([item])
    assert registry.supports(rule,'2026-12-31')==[]
    assert registry.supports(rule,'2027-01-01')==['SYNTHETIC-E1']
    assert registry.supports(rule,'2028-01-01')==[]


def test_evidence_published_after_assessment_is_not_available_yet():
    from backend.evidence.registry import EvidenceRegistry
    item=evidence_record(); item['citation']['document_date']='2026-12-06'
    rule={k:v for k,v in item['citation'].items() if k not in ('schema_version','citation_id')}
    rule['rule_id']='SYNTHETIC-R1'
    assert EvidenceRegistry([item]).supports(rule,'2026-12-05')==[]
