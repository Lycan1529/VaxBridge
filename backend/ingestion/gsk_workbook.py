"""Observed GSK workbook profile; normalization is not legal verification."""
from collections import Counter, defaultdict
from datetime import datetime
from backend.ingestion.cantonal import CANTONS, VACCINES, _coverage, read_worksheets

LABELS=('Influenza','COVID-19','TBE (FSME)','Herpes zoster (shingles)',
        'Diphtheria-tetanus-pertussis booster (± polio)','Pneumococcal','Meningococcal','RSV')
CATEGORY_MAP=dict(zip(LABELS,VACCINES))
PERMISSION_MAP={'Allowed':('permitted','any'),'Not in cantonal list':('not_permitted','unknown'),
                'Follow-up doses only':('permitted','follow_up_only')}
OVERVIEW_MAP={'Y':('permitted','any'),'N':('not_permitted','unknown'),'F':('permitted','follow_up_only'),**PERMISSION_MAP}
REQUIRED={'Rules':('Key','Canton','Canton name','Vaccine','Pharmacist may vaccinate','Min. age',
    'Prescription needed','Vaccine-specific note','pharmaSuisse 11.11.2026','Status','Source','Source URL','Source date'),
    'Cantons':('Canton','Canton name','General conditions','Source','Source URL','Source date','Second check','Status'),
    'Overview':('Canton','Canton name',*LABELS,'Overall status')}


def _table(grid,headers,sheet,issues):
    if not grid:
        issues.append({'code':'missing_worksheet','worksheet':sheet}); return []
    names=[cell['value'] for cell in grid[0]]
    if any(names.count(name)!=1 for name in headers):
        issues.append({'code':'unsupported_columns','worksheet':sheet}); return []
    indices={name:names.index(name) for name in headers}
    return [{**{name:row[col]['value'] if col<len(row) else None for name,col in indices.items()},'_row':n}
            for n,row in enumerate(grid[1:],2) if any(c['value'] is not None for c in row)]


def _date(value):
    if not isinstance(value,str): return None
    for fmt in ('%Y-%m-%d','%d.%m.%Y'):
        try:return datetime.strptime(value,fmt).date().isoformat()
        except ValueError:pass
    return None


def normalize_gsk_workbook(path,sheets):
    issues=[]
    for name in ('Overview','Rules','Cantons','National_2027'):
        if name not in sheets:issues.append({'code':'missing_worksheet','worksheet':name})
    if not any(n in sheets for n in ('README','Instructions')):
        issues.append({'code':'missing_worksheet','worksheet':'README/Instructions'})
    for name,grid in sheets.items():
        for row in grid:
            for cell in row:
                if cell['formula']:issues.append({'code':'formula_requires_review','worksheet':name,'cell':cell['cell']})
    rules=_table(sheets.get('Rules',[]),REQUIRED['Rules'],'Rules',issues)
    generals=_table(sheets.get('Cantons',[]),REQUIRED['Cantons'],'Cantons',issues)
    cached=read_worksheets(path,data_only=True)
    overview=_table(cached.get('Overview',[]),REQUIRED['Overview'],'Overview',issues)
    gc=Counter(r['Canton'] for r in generals)
    general={r['Canton']:r for r in generals}
    overview_by_canton=defaultdict(list)
    for row in overview:
        if row['Canton'] in CANTONS:overview_by_canton[row['Canton']].append(row)
    keys=Counter((r['Canton'],CATEGORY_MAP.get(r['Vaccine'])) for r in rules)
    normalized=[]
    for r in rules:
        c=r['Canton'];v=CATEGORY_MAP.get(r['Vaccine']);g=general.get(c,{})
        codes=[];conflicts=[]
        if c not in CANTONS:codes.append('invalid_canton')
        if v is None:codes.append('invalid_vaccine')
        if keys[(c,v)]>1:codes.append('duplicate_key')
        permission,dose=PERMISSION_MAP.get(r['Pharmacist may vaccinate'],('unknown','unknown'))
        if r['Pharmacist may vaccinate'] not in PERMISSION_MAP:codes.append('invalid_permission')
        age=r['Min. age']
        if isinstance(age,str) and age.isascii() and age.strip().isdigit():age=int(age.strip())
        if age is None:codes.append('missing_minimum_age')
        elif type(age) not in (int,float) or age<0:codes.append('invalid_minimum_age')
        if not r['Source'] or not r['Source URL']:codes.append('missing_reference')
        parsed_date=_date(r['Source date'])
        if parsed_date is None:codes.append('unresolved_source_date')
        if not g or not g.get('General conditions') or not g.get('Source') or not g.get('Source URL'):codes.append('incomplete_general_conditions')
        if gc[c]>1:codes.append('duplicate_canton_conditions')
        codes.append('unverified_general_conditions')
        secondary=PERMISSION_MAP.get(r['pharmaSuisse 11.11.2026'])
        if secondary is None:codes.append('unrecognized_secondary_permission')
        elif (permission,dose)!=secondary:
            codes.append('secondary_source_conflict')
            conflicts.append({'source_id':'D04','locator':{'worksheet':'Rules','cell_range':f"I{r['_row']}"},'declared_permission':r['pharmaSuisse 11.11.2026']})
        overs=overview_by_canton.get(c,[])
        if not overs:codes.append('missing_overview_canton')
        if len(overs)>1:codes.append('duplicate_overview_canton')
        for over in overs:
            cell=over.get(r['Vaccine']);pair=OVERVIEW_MAP.get(cell)
            if cell is None:codes.append('overview_cache_missing')
            elif pair is None:codes.append('unrecognized_overview_permission')
            elif pair!=(permission,dose):
                codes.append('worksheet_conflict');conflicts.append({'worksheet':'Overview','row':over['_row'],'declared_permission':cell})
        for code in codes:issues.append({'code':code,'worksheet':'Rules','row':r['_row'],'canton':c,'vaccine_category':v})
        normalized.append({'source_id':'T01','canton':c,'vaccine_category':v,'permission':'unknown',
            'declared_permission':permission,'declared_permission_wording':r['Pharmacist may vaccinate'],
            'minimum_age':age,'minimum_age_wording':r['Min. age'],'prescription':'unknown','prescription_wording':r['Prescription needed'],
            'dose_restriction':dose,'vaccine_conditions':r['Vaccine-specific note'],
            'general_conditions':g.get('General conditions'),'general_conditions_verification':'unverified',
            'general_source_reference':g.get('Source'),'general_source_url':g.get('Source URL'),
            'general_source_date':_date(g.get('Source date')),'general_declared_status':g.get('Status'),
            'general_second_check':g.get('Second check'), 'source_reference':r['Source'],'source_url':r['Source URL'],
            'source_date':parsed_date,'source_date_wording':r['Source date'],
            'verification_status':'unverified','declared_verification_status':r['Status'],
            'conflicting_evidence':conflicts,'unconfirmed_assumptions':codes,
            'locator':{'worksheet':'Rules','cell_range':f"A{r['_row']}:M{r['_row']}"}})
    return {'profile':'gsk-pack','sheets':list(sheets),'rows':sheets,'cached_rows':cached,'normalized_rules':normalized,
            'coverage':_coverage(normalized),'issues':issues}
