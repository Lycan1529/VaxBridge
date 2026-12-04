"""Print a synthetic unknown integration response; accepts no patient input."""
import json
from backend.evidence.registry import EvidenceRegistry
from backend.rules.engine import Engine, assess_request


def synthetic_response():
    context={'schema_version':'1.0.0','context_id':'SYNTHETIC-INTEGRATION-ONLY','assessment_date':'2026-12-05',
             **{field:{'state':'missing','reason':'SYNTHETIC_NOT_ENTERED'}
                for field in ('age_years','canton','pregnancy','risk_factors')},
             'vaccination_history_status':'unknown','vaccinations':[]}
    return assess_request(Engine(EvidenceRegistry()),context,'influenza')


if __name__=='__main__':
    print(json.dumps(synthetic_response(),ensure_ascii=False,indent=2))
