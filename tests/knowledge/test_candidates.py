"""Candidate preparation tests contain token sentences, not clinical expectations."""
from copy import deepcopy


def documents():
    return [{'passages':[{'source_id':'D01','page':4,'text':'SYNTHETIC header\nInfluenza token, 99 Jahre.\nSYNTHETIC context.\n',
                         'verification_status':'unverified','metadata':{'source_id':'D01','checksum_sha256':'a'*64,'document_version':'synthetic-v1'}}]}]


def sources():
    return [{'source_id':'D01','document_version':'synthetic-v1','publication_date':None,
             'effective_from':None,'checksum_sha256':'a'*64,'title':'Synthetic document'}]


def test_candidates_reference_exact_offsets_and_never_activate():
    from backend.ingestion.candidates import prepare_candidates
    report=prepare_candidates(documents(),sources())
    candidate=report['candidate_rules'][0]
    assert candidate['vaccine_category']=='influenza'
    assert candidate['source_id']=='D01'
    assert candidate['locator']=={'page':4}
    start,end=candidate['passage_offsets']
    assert candidate['supporting_passage']==documents()[0]['passages'][0]['text'][start:end]
    assert candidate['human_verification_status']=='unverified'
    assert candidate['activation_status']=='disabled'
    assert candidate['age_boundaries']['status']=='requires_interpretation'
    assert candidate['effective_from'] is None
    assert '99 Jahre' in candidate['numeric_mentions']
    assert report['counts_by_category']['influenza']==1
    assert report['counts_by_category']['rsv']==0
    assert report['evidence_records'][0]['evidence_id']==candidate['evidence_id']


def test_candidate_preparation_is_reproducible_and_does_not_mutate():
    from backend.ingestion.candidates import prepare_candidates
    docs=documents();before=deepcopy(docs)
    assert prepare_candidates(docs,sources())==prepare_candidates(docs,sources())
    assert docs==before


def test_nonclinical_sources_cannot_seed_clinical_candidates():
    from backend.ingestion.candidates import prepare_candidates
    docs=documents();docs[0]['passages'][0]['source_id']='D02'
    assert prepare_candidates(docs,sources())['candidate_rules']==[]


def test_candidate_without_source_checksum_is_not_prepared():
    from backend.ingestion.candidates import prepare_candidates
    report=prepare_candidates(documents(),[])
    assert report['candidate_rules']==[]
    assert report['issues'][0]['code']=='missing_source_integrity_record'


def test_stale_passage_cannot_inherit_a_new_source_checksum():
    from backend.ingestion.candidates import prepare_candidates
    docs=documents();docs[0]['passages'][0]['metadata']['checksum_sha256']='b'*64
    report=prepare_candidates(docs,sources())
    assert report['candidate_rules']==[]
    assert report['issues'][0]['code']=='passage_source_integrity_mismatch'
