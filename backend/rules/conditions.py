"""Small three-valued condition interpreter. No eval or coerced unknowns."""
FIELDS=frozenset({'age_years','canton','pregnancy','risk_factors','assessment_date',
                  'vaccination_history_status','vaccinated_categories'})


def evaluate_condition(condition,context):
    field=condition['field']
    if field not in FIELDS: return None
    if field=='vaccinated_categories':
        from backend.rules.history import history_gaps
        if history_gaps(context): return None
        value=[event['vaccine_category']['value'] for event in context['vaccinations']]
    else:
        value=context.get(field)
        if isinstance(value,dict):
            if value.get('state')!='known': return None
            value=value['value']
        if field=='vaccination_history_status' and value!='known': return None
    expected=condition['value']; operator=condition['operator']
    try:
        if operator=='equals': return type(value)==type(expected) and value==expected
        if operator=='in': return isinstance(expected,list) and any(type(value)==type(v) and value==v for v in expected)
        if operator=='contains': return isinstance(value,list) and any(type(v)==type(expected) and v==expected for v in value)
        if operator in ('greater_than_or_equal','less_than'):
            if type(value) not in (int,float) or type(expected) not in (int,float): return None
            return value>=expected if operator=='greater_than_or_equal' else value<expected
    except (TypeError,ValueError): return None
    return None
