"""Offline QA traceability integrity. A valid map is not a passed acceptance run."""
import ast
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
ORIGINALS = {'QA_TEST_PLAN.md','ACCEPTANCE_CRITERIA.md','SAFETY_TEST_MATRIX.md','DEMO_READINESS_CHECKLIST.md'}


def original_cases(text):
    result = {}
    for line in text.splitlines():
        match = re.match(r'\| ([A-Z]\d\d)(?:–([A-Z]\d\d))? \| (P[012](?:/P[012])?) \|', line)
        if not match:
            continue
        first, last, severity = match.groups()
        ids = [first] if not last else [first[0]+f'{n:02}' for n in range(int(first[1:]), int(last[1:])+1)]
        for case_id in ids:
            if case_id in result:
                raise ValueError('Duplicate original case')
            result[case_id] = severity
    return result


def validate_framework(root=ROOT):
    root = Path(root).resolve()
    folder = root/'docs/qa'
    mapping = json.loads((folder/'traceability.json').read_text())
    if set(mapping['original_sha256']) != ORIGINALS:
        raise ValueError('All four originals must be preserved')
    for name, checksum in mapping['original_sha256'].items():
        if sha256((folder/name).read_bytes()).hexdigest() != checksum:
            raise ValueError('Original QA document changed')
    for name in ORIGINALS:
        for target in re.findall(r'\]\(([^)#]+)(?:#[^)]*)?\)', (folder/name).read_text()):
            if '://' not in target and not (folder/target).is_file():
                raise ValueError('Broken internal reference')
    expected = original_cases((folder/'SAFETY_TEST_MATRIX.md').read_text())
    expected.update({f'QA-X{i:02}':priority for i, priority in enumerate(['P0','P0','P0','P1','P0','P1'],1)})
    cases = mapping['cases']
    if len(cases) != len(expected) or {r['id'] for r in cases} != set(expected):
        raise ValueError('Missing, duplicate or unknown QA identifier')
    for row in cases:
        if row['priority'] != expected[row['id']]:
            raise ValueError('Severity changed')
        if row['execution_status'] != 'NOT RUN':
            raise ValueError('Baseline is not an execution receipt')
        if row['id'][:1] != 'Q' and row['clinical_expected'] != 'PENDING SOURCE VERIFICATION':
            raise ValueError('Clinical approval cannot be inferred from coverage')
        if row['coverage'] not in ('missing','partial') or not row['gap']:
            raise ValueError('Coverage scope/gap must be explicit')
        for ref in row['engineering_tests']:
            path = (root/ref['path']).resolve()
            if not path.is_relative_to(root) or not path.is_file():
                raise ValueError('Missing/unsafe test path')
            text = path.read_text()
            if path.suffix == '.py':
                symbols = {n.name for n in ast.walk(ast.parse(text)) if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef))}
                if ref['symbol'] not in symbols:
                    raise ValueError('Missing Python test symbol')
            elif ref['symbol'] not in text:
                raise ValueError('Missing JavaScript case marker')
    return {'fenrir_cases':len(expected)-6,'supplementary_cases':6,'clinical_approved':0,
            'coverage':dict(Counter(r['coverage'] for r in cases)),
            'baseline_execution':{'NOT RUN':len(cases)}}


def traceability_markdown(root=ROOT):
    validate_framework(root)
    data=json.loads((Path(root)/'docs/qa/traceability.json').read_text())
    lines=['# Engineering test traceability', '', 'Generated from traceability.json; all mappings are partial or missing. Original Fenrir cases remain NOT RUN and clinical expectations PENDING SOURCE VERIFICATION. Engineering executions are recorded separately in EXECUTION.md. A test path is not proof that the entire acceptance case passed.', '', '| Case | Priority | Existing engineering coverage | Missing / limitation |','|---|---|---|---|']
    for row in data['cases']:
        refs='; '.join(f"[{r['path']}::{r['symbol']}](../../{r['path']})" for r in row['engineering_tests']) or 'None'
        lines.append(f"| {row['id']} | {row['priority']} | {refs} | {row['gap']} |")
    return '\n'.join(lines)+'\n'


if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write-report',action='store_true')
    args=parser.parse_args()
    report=traceability_markdown()
    path=ROOT/'docs/qa/TRACEABILITY.md'
    if args.write_report:
        path.write_text(report)
    elif not path.is_file() or path.read_text()!=report:
        parser.exit(1,'Traceability report stale; run --write-report.\n')
    print(json.dumps(validate_framework()))
