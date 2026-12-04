"""History integrity only. No dose counts or intervals are inferred."""
from datetime import date


def history_gaps(context):
    gaps=[]
    if context['vaccination_history_status']!='known': gaps.append('vaccination_history_status')
    ids=set()
    for event in context['vaccinations']:
        if event['event_id'] in ids: gaps.append('vaccinations.duplicate_event_id')
        ids.add(event['event_id'])
        if event['confirmation_status']!='pharmacist_confirmed': gaps.append('vaccinations.confirmation_status')
        for field in ('administered_on','vaccine_category'):
            if event[field]['state']!='known': gaps.append('vaccinations.'+field)
        if event['administered_on']['state']=='known' and date.fromisoformat(event['administered_on']['value'])>date.fromisoformat(context['assessment_date']):
            gaps.append('vaccinations.future_date')
    return sorted(set(gaps))
