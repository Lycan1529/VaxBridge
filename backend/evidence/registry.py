"""In-memory, local lexical evidence registry. No network, storage or model calls."""
from copy import deepcopy
from datetime import date
import re
from scripts.validate_contracts import validate_contract

PROVENANCE_FIELDS=('source_id','supporting_passage','document_version','document_date',
                   'locator','effective_from','effective_until','verification_status')


class EvidenceRegistry:
    def __init__(self, records=()):
        self._records={}
        for original in records:
            record=deepcopy(original)
            validate_contract('EvidenceCitation',record['citation'])
            for field in ('document_title','original_url','source_kind','related_rule_ids'):
                if not record.get(field): raise ValueError('incomplete_evidence_metadata')
            if record['source_kind'] not in ('primary','secondary'):
                raise ValueError('invalid_source_kind')
            if not isinstance(record['related_rule_ids'],list) or not all(isinstance(r,str) and r for r in record['related_rule_ids']):
                raise ValueError('invalid_related_rule_ids')
            key=record['citation']['citation_id']
            if key in self._records: raise ValueError('duplicate_evidence_id')
            self._records[key]=record

    def get(self, evidence_id, verified_only=False):
        record=self._records.get(evidence_id)
        if record is None or (verified_only and record['citation']['verification_status']!='verified'):
            return None
        return deepcopy(record)

    def search(self, query):
        tokens=set(re.findall(r'\w+',query.casefold()))
        if not tokens: return []
        matches=[]
        for key,record in sorted(self._records.items()):
            words=set(re.findall(r'\w+',record['citation']['supporting_passage'].casefold()))
            if tokens<=words: matches.append(self.get(key))
        return matches

    def supports(self, rule, assessment_date):
        day=date.fromisoformat(assessment_date)
        if rule.get('verification_status')!='verified': return []
        matches=[]
        for key,record in sorted(self._records.items()):
            citation=record['citation']
            if record['source_kind']!='primary': continue
            if rule['rule_id'] not in record['related_rule_ids']: continue
            if not all(citation.get(k)==rule.get(k) for k in PROVENANCE_FIELDS): continue
            if citation['verification_status']!='verified': continue
            if day<date.fromisoformat(citation['document_date']): continue
            if day<date.fromisoformat(citation['effective_from']): continue
            if citation['effective_until'] and day>=date.fromisoformat(citation['effective_until']): continue
            if citation['source_id']=='D02' and day<date(2027,1,1): continue
            matches.append(key)
        return matches
