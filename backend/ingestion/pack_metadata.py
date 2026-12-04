"""Catalogue adapter for the uploaded pack's metadata format, not rule ingestion.

Raw version labels stay raw. Publication/effective dates require source review.
No network, booklet extraction, evidence verification or rule activation occurs.
"""
from collections import Counter
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from backend.ingestion.cantonal import read_worksheets
from backend.ingestion.inventory import SOURCE_IDS

HEADERS={'source_id':'ID','folder':'Folder','filename':'File name','title':'Title',
         'publisher':'Publisher / author','type':'Type','language':'Language',
         'document_version':'Date / version','purpose':'What it is used for',
         'original_url':'Source URL','retrieved_on':'Retrieved on'}


def inspect_pack_metadata(path,pack_root):
    sheets=read_worksheets(path)
    grid=sheets.get('Sources',[])
    issues=[]
    if not grid or any([c['value'] for c in grid[0]].count(header)!=1 for header in HEADERS.values()):
        raise ValueError('unsupported_pack_metadata_columns')
    headers=[c['value'] for c in grid[0]]
    indices={key:headers.index(header) for key,header in HEADERS.items()}
    raw_rows=[]
    for number,row in enumerate(grid[1:],2):
        if not any(c['value'] is not None for c in row): continue
        raw_rows.append({**{key:row[col]['value'] if col<len(row) else None for key,col in indices.items()},
                         'row':number,'formula':any(c['formula'] for c in row)})
    counts=Counter(r['source_id'] for r in raw_rows)
    for sid,count in counts.items():
        if count>1: issues.append({'code':'duplicate_source_id','source_id':sid})
    sources,booklets,links,files=[],[],[],[]
    root=Path(pack_root).resolve()
    for row in raw_rows:
        sid=row['source_id']
        if row['formula']:
            issues.append({'code':'formula_requires_review','worksheet':'Sources','row':row['row']}); continue
        if counts[sid]>1: continue
        try: retrieved=datetime.strptime(row['retrieved_on'],'%d.%m.%Y').date().isoformat()
        except (TypeError,ValueError):
            retrieved=None; issues.append({'code':'invalid_retrieval_date','source_id':sid})
        common={key:row[key] for key in ('source_id','title','publisher','type','language','document_version','purpose','original_url')}
        common.update(retrieved_on=retrieved,verification_status='unverified',
                      metadata_locator={'worksheet':'Sources','cell_range':f"A{row['row']}:K{row['row']}"})
        if sid in SOURCE_IDS:
            folder=row['folder']; filename=row['filename']
            if not isinstance(folder,str) or not isinstance(filename,str):
                issues.append({'code':'unsafe_path','source_id':sid}); continue
            relative=Path(filename) if folder=='(root)' else Path(folder)/filename
            target=(root/relative).resolve()
            safe=not relative.is_absolute() and target.is_relative_to(root)
            common.update(local_filename=relative.as_posix(),publication_date=None,effective_from=None,
                          extraction_status='blocked_pending_source_review')
            sources.append(common)
            if not safe:
                issues.append({'code':'unsafe_path','source_id':sid}); continue
            present=target.is_file()
            files.append({'source_id':sid,'available':present,
                          'checksum_sha256':sha256(target.read_bytes()).hexdigest() if present else None,
                          'verification_status':'unverified'})
            if not present: issues.append({'code':'missing_file','source_id':sid})
            issues.extend({'code':code,'source_id':sid} for code in ('publication_date_unresolved','effective_date_unresolved'))
        elif isinstance(sid,str) and sid.startswith('B'):
            booklets.append({**common,'local_filename':str(Path(str(row['folder']))/str(row['filename']))})
        elif isinstance(sid,str) and sid.startswith('L'):
            links.append(common)
        else: issues.append({'code':'unrecognized_catalogue_id','source_id':sid})
    available={f['source_id'] for f in files if f['available']}
    return {'status':'catalogue_only_unverified','sheets':list(sheets),'raw_rows':raw_rows,
            'source_records':sources,'booklet_records':booklets,'link_records':links,'issues':issues,
            'availability':{'available_count':len(available),'missing_source_ids':sorted(SOURCE_IDS-available),'files':files}}
