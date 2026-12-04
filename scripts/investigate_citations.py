"""Local-only follow-up of unresolved native quote references. Never verifies rules."""
import argparse
import contextlib
import io
import logging
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from pypdf import PdfReader
from backend.evidence.quote_review import locate_quote
from backend.ingestion.pack_metadata import inspect_pack_metadata
from scripts.validate_contracts import ROOT


def investigate(audit,pack):
    pack=Path(pack).resolve()
    sources={r['source_id']:r for r in inspect_pack_metadata(pack/'04_Sources_metadata.xlsx',pack)['source_records']}
    pages={};alternate={};results=[]
    for record in audit['records']:
        if record.get('quote_match')!='not_found':continue
        sid=record['source_id'];path=(pack/sources[sid]['local_filename']).resolve()
        if not path.is_relative_to(pack) or not path.is_file() or sha256(path.read_bytes()).hexdigest()!=record['source_checksum_sha256']:
            results.append({'native_citation_id':record['native_citation_id'],'source_id':sid,'location_status':'source_integrity_blocked','verification_status':'unverified'});continue
        if sid not in pages:
            pages[sid]=[p.extract_text() or '' for p in PdfReader(path,strict=True).pages]
            # Second extractor is deterministic/local. Keep its full output out of logs/Git.
            alternate[sid]=[]
            for n in range(1,len(pages[sid])+1):
                result=subprocess.run(['pdftotext','-f',str(n),'-l',str(n),str(path),'-'],capture_output=True,text=True,check=True)
                alternate[sid].append(result.stdout)
        page=record['locator']['page'];quote=record['native_quote']
        primary=locate_quote(quote,pages[sid],page)
        other=locate_quote(quote,alternate[sid],page)
        results.append({'native_citation_id':record['native_citation_id'],'source_id':sid,'native_quote':quote,
            'source_checksum_sha256':record['source_checksum_sha256'],'pypdf':primary,'pdftotext':other,
            'location_status':other['location_status'],'verification_status':'unverified',
            'requires_human_review':True,'source_excerpt_pages':other.get('located_pages',[])})
    return {'investigated_count':len(results),'records':results,'location_counts':dict(Counter(r['location_status'] for r in results)),
            'qualified_verified':0,'activated_rules':0,
            'note':'Located text, omitted fragments and adjacent pages are distinct from exact quotations and qualified review.'}


def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--audit',type=Path,required=True);p.add_argument('--pack',type=Path,required=True);p.add_argument('--output',type=Path,required=True)
    a=p.parse_args();output=a.output.resolve()
    if not output.is_relative_to((ROOT/'data/processed').resolve()):p.exit(2,'Keep restricted investigation outputs in ignored data/processed/.\n')
    # Parser warnings/exceptions can contain restricted bytes. Fail closed with codes.
    previous=logging.root.manager.disable
    try:
        logging.disable(logging.CRITICAL)
        with contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
            result=investigate(json.loads(a.audit.read_text()),a.pack)
    except Exception:
        p.exit(2, 'LOCAL_INVESTIGATION_FAILED: inspect sources locally; no verification performed.\n')
    finally:
        logging.disable(previous)
    output.parent.mkdir(parents=True,exist_ok=True);output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items() if k!='records'}))


if __name__=='__main__':main()
