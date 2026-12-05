"""Prepare identity-only receipts; never executes RT cases or approves clinical rules."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from scripts.validate_qa_framework import ROOT, original_cases

LEDGER={'PASS':0,'FAIL':0,'BLOCKED':2,'NOT RUN':11}
SOURCE_IDS={'D01','D02','D03','D04','D05','T01'}
REQUIRED_RUNTIME_FILES=(
 'engine/src/engine.js','engine/src/i18n.js','engine/data/rules.json',
 'engine/data/cantons.json','engine/data/products.json','integration/js-v1-adapter.mjs',
 'frontend/src/integration/engine.ts','frontend/src/features/counter/Counter.tsx',
 'frontend/src/features/booklet/Booklet.tsx','frontend/src/features/booklet/review.ts','frontend/src/App.tsx',
 'frontend/package-lock.json','frontend/vite.config.ts')


def validate_audit_map(root=ROOT):
    root=Path(root);folder=root/'docs/qa'
    data=json.loads((folder/'runtime-audit-map.json').read_text())
    audit=folder/'TASK02_RUNTIME_SAFETY_AUDIT.md'
    if data['audit_file']!=audit.name or sha256(audit.read_bytes()).hexdigest()!=data['audit_sha256']:
        raise ValueError('Audit original changed')
    rows=data['cases']
    if len(rows)!=13 or {r['id'] for r in rows}!={f'RT{i:02}' for i in range(1,14)}:
        raise ValueError('Missing/duplicate RT identifier')
    qa=original_cases((folder/'SAFETY_TEST_MATRIX.md').read_text())
    qa.update({f'AC{i:02}':None for i in range(1,13)})
    for r in rows:
        expected='BLOCKED' if r['id'] in ('RT09','RT13') else 'NOT RUN'
        if r['baseline_state']!=expected or r['execution_receipt'] is not None:
            raise ValueError('Preparation cannot change independent execution state')
        if not r['references'] or not r['gap'] or not set(r['qa_ids'])<=qa.keys():
            raise ValueError('Incomplete/unknown crosswalk')
        for ref in r['references']:
            path=Path(ref.split('::')[0])
            resolved=(root/path).resolve()
            if not resolved.is_relative_to(root.resolve()) or not resolved.is_file():
                raise ValueError('Missing/unsafe crosswalk reference')
    counts=Counter(r['baseline_state'] for r in rows)
    if data['ledger']!=LEDGER or any(counts[k]!=v for k,v in LEDGER.items()) or data['corrected_build_gate']!='BLOCKED':
        raise ValueError('Independent ledger changed')
    return data


def _git(root,*args):
    r=subprocess.run(['git','-C',str(root),*args],capture_output=True,check=True)
    return r.stdout


def prepare_review(runtime_root,expected_revision,pack_root=None,source_manifest=None,*,corrected_target=False):
    root=Path(runtime_root).resolve();issues=[];files={};sources={};revision=None
    if not corrected_target:issues.append('CORRECTED_TARGET_NOT_SUPPLIED')
    if not re.fullmatch(r'[0-9a-f]{40}',expected_revision):issues.append('EXACT_SHA_REQUIRED')
    try:
        if Path(_git(root,'rev-parse','--show-toplevel').decode().strip()).resolve()!=root:
            raise ValueError()
        revision=_git(root,'rev-parse','HEAD').decode().strip()
        if revision!=expected_revision:issues.append('REVISION_MISMATCH')
        if _git(root,'status','--porcelain','--untracked-files=all').strip():issues.append('RUNTIME_CHECKOUT_DIRTY')
    except (OSError,ValueError,subprocess.SubprocessError):issues.append('RUNTIME_GIT_IDENTITY_UNAVAILABLE')
    for name in REQUIRED_RUNTIME_FILES:
        path=(root/name).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            issues.append('RUNTIME_FILE_MISSING_OR_UNSAFE:'+name);continue
        checksum=sha256(path.read_bytes()).hexdigest();files[name]=checksum
        try:
            if sha256(_git(root,'show',f'HEAD:{name}')).hexdigest()!=checksum:
                issues.append('RUNTIME_FILE_NOT_BOUND_TO_HEAD:'+name)
        except (OSError,subprocess.SubprocessError):issues.append('RUNTIME_FILE_NOT_BOUND_TO_HEAD:'+name)
    if not pack_root or not isinstance(source_manifest,dict) or set(source_manifest)!=SOURCE_IDS:
        issues.append('SIX_SOURCE_MANIFEST_REQUIRED')
    else:
        pack=Path(pack_root).resolve()
        for sid in sorted(SOURCE_IDS):
            record=source_manifest[sid]
            if not isinstance(record,dict) or not isinstance(record.get('path'),str) or not isinstance(record.get('sha256'),str):
                issues.append('SOURCE_MANIFEST_INVALID:'+sid);continue
            path=(pack/record['path']).resolve()
            if not path.is_relative_to(pack) or not path.is_file():
                issues.append('SOURCE_MISSING_OR_UNSAFE:'+sid);continue
            checksum=sha256(path.read_bytes()).hexdigest();sources[sid]=checksum
            if checksum!=record['sha256']:issues.append('SOURCE_CHECKSUM_MISMATCH:'+sid)
    return {'preflight':'BLOCKED' if issues else 'READY_FOR_INDEPENDENT_EXECUTION',
        'expected_revision':expected_revision,'observed_revision':revision,'runtime_sha256':files,
        'source_sha256':sources,'issues':issues,'rt_ledger':dict(LEDGER),'rt_cases_executed':0,
        'clinical_approved':0,'note':'Identity checks only; corrected-target declaration is not approval. Verify running bundle/route coverage separately.'}


def main():
    import argparse
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--check-map',action='store_true',help='Validate baseline only; do not execute RT cases')
    p.add_argument('--runtime-root',type=Path);p.add_argument('--expected-revision')
    p.add_argument('--pack-root',type=Path);p.add_argument('--source-manifest',type=Path)
    p.add_argument('--corrected-target',action='store_true',help='Explicitly supplied corrected target, not an approval flag')
    p.add_argument('--output',type=Path);a=p.parse_args()
    if a.check_map:
        print(json.dumps({'rt_ledger':validate_audit_map()['ledger'],'rt_cases_executed':0}));return
    if not a.runtime_root or not a.expected_revision or not a.output:p.error('Runtime root, exact revision and output are required for preflight')
    if not a.output.resolve().is_relative_to((ROOT/'data/processed').resolve()):p.exit(2,'Keep receipts in ignored data/processed/.\n')
    try:
        validate_audit_map()
        manifest=json.loads(a.source_manifest.read_text()) if a.source_manifest else None
        result=prepare_review(a.runtime_root,a.expected_revision,a.pack_root,manifest,corrected_target=a.corrected_target)
    except Exception:p.exit(2,'REVIEW_PREPARATION_FAILED: inspect inputs locally.\n')
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'preflight':result['preflight'],'rt_ledger':result['rt_ledger'],'rt_cases_executed':0}))
    if result['preflight']=='BLOCKED':p.exit(1)


if __name__=='__main__':main()
