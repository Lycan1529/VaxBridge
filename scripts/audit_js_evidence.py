"""Reconcile a trusted local JS snapshot with local restricted originals."""
import argparse
import json
from pathlib import Path
from backend.evidence.js_sources import audit_citations
from scripts.validate_contracts import ROOT


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engine',type=Path,required=True)
    parser.add_argument('--pack',type=Path,required=True)
    parser.add_argument('--inventory',type=Path,help='Previously ingested local source snapshot for checksum comparison')
    parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args()
    output=args.output.resolve()
    if not output.is_relative_to((ROOT/'data/processed').resolve()):parser.exit(2,'Output must remain in ignored data/processed/.\n')
    baseline=json.loads(args.inventory.read_text())['inventory']['sources'] if args.inventory else []
    expected={r['source_id']:r['checksum_sha256'] for r in baseline}
    report=audit_citations(args.engine,args.pack,expected)
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'records':len(report['records']),'match_counts':report['match_counts'],'active_records':0}))


if __name__=='__main__':main()
