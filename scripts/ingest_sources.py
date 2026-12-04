"""Local source ingestion. Requires explicit local-processing clearance flag."""
import argparse
import json
from pathlib import Path
from backend.ingestion.pipeline import run_ingestion
from scripts.validate_contracts import ROOT


def main(argv=None):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pack',type=Path,required=True)
    parser.add_argument('--manifest',type=Path,required=True,help='JSON list of source metadata records')
    parser.add_argument('--metadata-sheet',required=True)
    parser.add_argument('--column-maps',type=Path)
    parser.add_argument('--metadata-profile',choices=('canonical','pack'),default='canonical')
    parser.add_argument('--prepare-candidates',action='store_true')
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--authorized-local-processing',action='store_true')
    args=parser.parse_args(argv)
    if not args.authorized_local_processing:
        parser.exit(2,'Local processing requires explicit authorization.\n')
    output=args.output.resolve()
    if not output.is_relative_to((ROOT/'data/processed').resolve()):
        parser.exit(2,'Output must be inside ignored data/processed/.\n')
    try:
        records=json.loads(args.manifest.read_text())
        maps=json.loads(args.column_maps.read_text()) if args.column_maps else None
        report=run_ingestion(args.pack,records,args.pack/'04_Sources_metadata.xlsx',args.metadata_sheet,maps,metadata_profile=args.metadata_profile)
        if args.prepare_candidates:
            from backend.ingestion.candidates import prepare_candidates
            report['candidate_review']=prepare_candidates(report['documents'],report['inventory']['sources'])
        output.parent.mkdir(parents=True,exist_ok=True)
        output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    except Exception:
        parser.exit(2,'Ingestion failed; inspect local inputs in the authorized environment.\n')
    print(json.dumps({'status':report['status'],'sources':len(report['inventory']['sources']),
                      'verified_rules':0}))
    return 0


if __name__=='__main__':
    raise SystemExit(main())
