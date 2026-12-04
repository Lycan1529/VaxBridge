"""Explicit worksheet adapter. Extracted cells are NEVER verified rules."""
from collections import Counter
from datetime import date, datetime
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter
from scripts.validate_contracts import SCHEMAS

CANTONS=tuple(SCHEMAS['CantonalRule']['properties']['canton']['enum'])
VACCINES=tuple(SCHEMAS['VaccineCategory']['enum'])
EXPECTED_SHEETS=('Instructions','Overview','Rules','Cantons','National_2027')
RULE_COLUMNS=('canton','vaccine_category','permission','minimum_age','prescription',
              'dose_restriction','vaccine_conditions','source_reference','source_date','verification_status')
PERMISSIONS={'permitted','not_permitted','unknown','contradictory'}


def _cell_value(cell):
    if isinstance(cell.value,(datetime,date)): return cell.value.date().isoformat() if isinstance(cell.value,datetime) else cell.value.isoformat()
    return cell.value


def read_worksheets(path, data_only=False):
    """Preserve every cell coordinate and formula without executing it."""
    wb=load_workbook(Path(path),read_only=True,data_only=data_only,keep_links=False)
    try:
        return {ws.title:[[{ 'cell':f'{get_column_letter(col)}{row_num}', 'value':_cell_value(cell),
                            'formula':cell.data_type=='f'} for col,cell in enumerate(row,1)]
                          for row_num,row in enumerate(ws.iter_rows(),1)] for ws in wb.worksheets}
    finally: wb.close()


def _rows(grid, required, issues, sheet, columns=None):
    """columns maps canonical field -> actual header; unknown layouts fail visibly."""
    if not grid:
        issues.append({'code':'unsupported_columns','worksheet':sheet}); return []
    names=[c['value'] for c in grid[0]]
    mapping=columns or {key:key for key in required}
    if any(names.count(mapping.get(key,key))!=1 for key in required):
        issues.append({'code':'unsupported_columns','worksheet':sheet}); return []
    indices={key:names.index(mapping.get(key,key)) for key in required}
    result=[]
    for index,row in enumerate(grid[1:],2):
        if not any(cell['value'] is not None for cell in row): continue
        values={key:row[column]['value'] if column<len(row) else None for key,column in indices.items()}
        values['_row']=index
        values['_formula']=any(c['formula'] for c in row)
        result.append(values)
    return result


def inspect_workbook(path, column_maps=None):
    issues=[]
    try: sheets=read_worksheets(path)
    except Exception:
        return {'sheets':[], 'rows':{}, 'normalized_rules':[], 'coverage':_coverage([]), 'issues':[{'code':'workbook_unreadable'}]}
    headers=[cell['value'] for cell in (sheets.get('Rules') or [[]])[0]]
    if 'Pharmacist may vaccinate' in headers and 'Key' in headers:
        from backend.ingestion.gsk_workbook import normalize_gsk_workbook
        return normalize_gsk_workbook(path,sheets)
    for name in EXPECTED_SHEETS:
        if name not in sheets: issues.append({'code':'missing_worksheet','worksheet':name})
    for name,grid in sheets.items():
        for row in grid:
            for cell in row:
                if cell['formula']: issues.append({'code':'formula_requires_review','worksheet':name,'cell':cell['cell']})
    maps=column_maps or {}
    rules=_rows(sheets.get('Rules',[]),RULE_COLUMNS,issues,'Rules',maps.get('Rules'))
    general=_rows(sheets.get('Cantons',[]),('canton','general_conditions','verification_status'),issues,'Cantons',maps.get('Cantons'))
    overview=_rows(sheets.get('Overview',[]),('canton','vaccine_category','permission'),issues,'Overview',maps.get('Overview'))
    generals={r['canton']:r for r in general}
    counts=Counter(r['canton'] for r in general)
    keys=Counter((r['canton'],r['vaccine_category']) for r in rules)
    normalized=[]
    for row in rules:
        c,v=row['canton'],row['vaccine_category']
        codes=[]
        if c not in CANTONS: codes.append('invalid_canton')
        if v not in VACCINES: codes.append('invalid_vaccine')
        if keys[(c,v)]>1: codes.append('duplicate_key')
        if row['permission'] not in PERMISSIONS: codes.append('invalid_permission')
        if not row['source_reference']: codes.append('missing_reference')
        try: date.fromisoformat(row['source_date'])
        except (TypeError,ValueError): codes.append('invalid_source_date')
        if row['minimum_age'] is not None and (type(row['minimum_age']) not in (int,float) or row['minimum_age']<0): codes.append('invalid_minimum_age')
        if row['prescription'] not in {'required','not_required','unknown','contradictory'}: codes.append('invalid_prescription')
        if row['dose_restriction'] not in {'any','follow_up_only','first_dose_only','unknown'}: codes.append('invalid_dose_restriction')
        g=generals.get(c)
        if not g or g['verification_status']!='verified' or g['_formula']: codes.append('unverified_general_conditions')
        if counts[c]>1: codes.append('duplicate_canton_conditions')
        conflicts=[r for r in overview if r['canton']==c and r['vaccine_category']==v and r['permission']!=row['permission']]
        if conflicts: codes.append('worksheet_conflict')
        if row['_formula']: codes.append('formula_requires_review')
        for code in codes: issues.append({'code':code,'worksheet':'Rules','row':row['_row'],'canton':c,'vaccine_category':v})
        normalized.append({**{k:row[k] for k in RULE_COLUMNS},
            'permission':row['permission'] if not codes else 'unknown',
            'declared_permission':row['permission'],
            'declared_verification_status':row['verification_status'],
            'verification_status':'unverified',
            'general_conditions':g['general_conditions'] if g else None,
            # Even a workbook cell saying verified is not independent source verification.
            'general_conditions_verification':'unverified',
            'conflicting_evidence':[{'worksheet':'Overview','row':r['_row'],'permission':r['permission']} for r in conflicts],
            'unconfirmed_assumptions':codes,
            'locator':{'worksheet':'Rules','cell_range':f"A{row['_row']}:{get_column_letter(len(sheets['Rules'][0]))}{row['_row']}"}})
    return {'sheets':list(sheets),'rows':sheets,'normalized_rules':normalized,
            'coverage':_coverage(normalized),'issues':issues}


def _coverage(rows):
    expected={(c,v) for c in CANTONS for v in VACCINES}
    present={(r['canton'],r['vaccine_category']) for r in rows}&expected
    return {'expected_count':208,'present_count':len(present),'verified_count':0,
            'missing':[{'canton':c,'vaccine_category':v} for c,v in sorted(expected-present)]}


def read_source_metadata(path, sheet, columns=None):
    """Explicit adapter for 04_Sources_metadata.xlsx; layout needs source inspection."""
    from backend.ingestion.inventory import REQUIRED
    issues=[]
    sheets=read_worksheets(path)
    rows=_rows(sheets.get(sheet,[]),REQUIRED,issues,sheet,columns)
    return {'records':[{k:v for k,v in row.items() if not k.startswith('_')} for row in rows if not row['_formula']],
            'issues':issues+[{'code':'formula_requires_review','worksheet':sheet,'row':r['_row']} for r in rows if r['_formula']]}
