"""Deterministic passage candidates for human review, NEVER executable rules.

Conditions, age boundaries, schedules and exceptions are intentionally not
interpreted by a model or guessed from adjacent numbers. Complete the semantic
fields locally during independent source review before any rule activation.
"""
from hashlib import sha256
import re
from scripts.validate_contracts import SCHEMAS

PATTERNS={
 'influenza':r'\b(?:influenza|grippe)\b',
 'covid_19':r'\b(?:covid[ -]?19|sars[ -]?cov[ -]?2)\b',
 'tbe':r'\b(?:fsme|tbe|zeckenenzephalitis)\b',
 'herpes_zoster':r'\b(?:herpes[ -]?zoster|zoster|gürtelrose)\b',
 'dtp_polio_booster':r'\b(?:diphtherie|tetanus|pertussis|poliomyelitis)\b',
 'pneumococcal':r'\bpneumokokk\w*',
 'meningococcal':r'\bmeningokokk\w*',
 'rsv':r'\b(?:rsv|respiratorisch\w*\s+synzytial\w*)\b'}
NUMBERS=re.compile(r'\b\d+(?:[.,]\d+)?\s*(?:Jahr(?:e|en)?|Monat(?:e|en)?|Woch(?:e|en)|Tag(?:e|en))\b',re.IGNORECASE)


def _windows(text,pattern):
    lines=text.splitlines(keepends=True)
    bounds=[];position=0
    for line in lines:
        bounds.append((position,position+len(line)));position+=len(line)
    windows=[]
    for n,line in enumerate(lines):
        if not pattern.search(line):continue
        start=bounds[max(0,n-1)][0];end=bounds[min(len(lines)-1,n+3)][1]
        if windows and start<=windows[-1][1]:windows[-1]=(windows[-1][0],end)
        else:windows.append((start,end))
    return windows


def prepare_candidates(documents,source_inventory):
    sources={r['source_id']:r for r in source_inventory}
    candidates=[];evidence=[];issues=[]
    for document in documents:
        for page in document['passages']:
            sid=page['source_id']
            if sid not in ('D01','D05'):continue  # Federal/secondary summaries do not seed clinical rules.
            source=sources.get(sid)
            if not source or not re.fullmatch(r'[0-9a-f]{64}',source.get('checksum_sha256') or ''):
                issues.append({'code':'missing_source_integrity_record','source_id':sid,'page':page['page']});continue
            page_metadata=page.get('metadata',{})
            if any(page_metadata.get(field)!=source.get(field) for field in ('source_id','checksum_sha256','document_version')):
                issues.append({'code':'passage_source_integrity_mismatch','source_id':sid,'page':page['page']});continue
            for category in SCHEMAS['VaccineCategory']['enum']:
                if sid=='D05' and category!='rsv':continue
                pattern=re.compile(PATTERNS[category],re.IGNORECASE)
                for start,end in _windows(page['text'],pattern):
                    passage=page['text'][start:end]
                    digest=sha256(passage.encode()).hexdigest()[:12]
                    cid=f"CAND-{category}-{sid}-p{page['page']}-{start}-{digest}"
                    eid=f'EV-{cid}'
                    pending=lambda: {'status':'requires_interpretation','evidence_id':eid}
                    candidate={'rule_id':cid,'candidate_type':'passage_review_not_executable',
                        'vaccine_category':category,'patient_conditions':pending(),'age_boundaries':pending(),
                        'intervals':pending(),'dose_requirements':pending(),'exceptions':pending(),
                        'numeric_mentions':list(dict.fromkeys(NUMBERS.findall(passage))),
                        'supporting_passage':passage,'passage_offsets':[start,end],
                        'source_id':sid,'locator':{'page':page['page']},'evidence_id':eid,
                        'document_version':source.get('document_version'),'publication_date':source.get('publication_date'),
                        'effective_from':source.get('effective_from'),'effective_until':source.get('effective_until'),
                        'human_verification_status':'unverified','activation_status':'disabled',
                        'review_flags':['check_context_tables_footnotes','verify_version_and_effective_dates',
                                        'exclude_contents_index_references','interpret_clinical_conditions_independently']}
                    candidates.append(candidate)
                    evidence.append({'evidence_id':eid,'related_rule_ids':[cid],'source_id':sid,
                        'document_title':source.get('title'),'document_version':source.get('document_version'),
                        'publication_date':source.get('publication_date'),'effective_from':source.get('effective_from'),
                        'original_url':source.get('original_url'),'locator':{'page':page['page']},
                        'supporting_passage':passage,'source_checksum_sha256':source['checksum_sha256'],
                        'source_kind':'primary','verification_status':'unverified','registry_status':'staged_not_active'})
    return {'status':'passage_candidates_require_semantic_review','candidate_rules':candidates,
        'evidence_records':evidence,'counts_by_category':{v:sum(c['vaccine_category']==v for c in candidates) for v in SCHEMAS['VaccineCategory']['enum']},
        'independently_verified_rules':0,'activated_rules':0,'issues':issues}
