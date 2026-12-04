"""Offline native-citation reconciliation. Extraction never grants approval."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
from pypdf import PdfReader
from backend.ingestion.pack_metadata import inspect_pack_metadata
from backend.ingestion.cantonal import inspect_workbook


def audit_citations(engine_root,pack_root,expected_source_hashes=None):
    engine_root=Path(engine_root).resolve();pack_root=Path(pack_root).resolve()
    rules=json.loads((engine_root/'data/rules.json').read_text())
    cantons=json.loads((engine_root/'data/cantons.json').read_text())
    catalogue=inspect_pack_metadata(pack_root/'04_Sources_metadata.xlsx',pack_root)
    sources={r['source_id']:r for r in catalogue['source_records']}
    pages={};checksums={};issues=[];mismatches=set();source_paths={}
    expected_source_hashes=expected_source_hashes or {}
    for sid,source in sources.items():
        path=(pack_root/source['local_filename']).resolve()
        if not path.is_relative_to(pack_root) or not path.is_file():
            issues.append({'code':'source_unavailable_or_unsafe','source_id':sid});continue
        checksums[sid]=sha256(path.read_bytes()).hexdigest()
        if sid in expected_source_hashes and checksums[sid]!=expected_source_hashes[sid]:
            mismatches.add(sid);issues.append({'code':'source_checksum_mismatch','source_id':sid});continue
        source_paths[sid]=path
        if path.suffix.lower()=='.pdf':
            try:pages[sid]=[p.extract_text() or '' for p in PdfReader(path,strict=True).pages]
            except Exception:issues.append({'code':'pdf_unreadable','source_id':sid})
    def integrity_status(sid):
        if sid not in checksums:return 'unavailable'
        if sid in mismatches:return 'mismatch'
        if sid in expected_source_hashes and checksums[sid]==expected_source_hashes[sid]:return 'matched_local_baseline'
        return 'computed_only_no_baseline'
    records=[]
    for identifier,native in sorted(rules.get('citations',{}).items()):
        sid=native.get('doc');page=native.get('page');quote=native.get('quote')
        content=pages.get(sid,[])
        state='invalid_page'
        if type(page) is int and 1<=page<=len(content):
            text=content[page-1]
            if not isinstance(quote,str) or not quote.strip():state='missing_quote'
            elif quote in text:state='exact_extracted_text'
            elif re.sub(r'\s+',' ',quote).strip() in re.sub(r'\s+',' ',text).strip():state='whitespace_normalized_only'
            else:state='not_found'
        if sid in mismatches:state='source_integrity_mismatch'
        records.append({'native_citation_id':identifier,'source_id':sid,'locator':{'page':page},
            'native_quote':quote,'quote_match':state,
            'native_document_version':rules.get('sources',{}).get(sid,{}).get('version'),
            'catalogue_document_version':sources.get(sid,{}).get('document_version'),
            'source_checksum_sha256':checksums.get(sid),'source_integrity_status':integrity_status(sid),'publication_date':None,'effective_from':None,
            'source_kind':'primary' if sid in {'D01','D02','D03','D05'} else 'secondary',
            'verification_status':'unverified','qualified_review_status':'pending','registry_candidate':None})
    table_path=source_paths.get('T01')
    if cantons.get('cantons'):
        table=inspect_workbook(table_path) if table_path else {'rows':{}}
        cached=table.get('cached_rows',table['rows']).get('Rules',[])
        original=table['rows'].get('Rules',[])
        keyed={row[0]['value']:(index,row) for index,row in enumerate(cached[1:],2) if row and isinstance(row[0]['value'],str)}
        for canton in cantons.get('cantons',{}).values():
            for native in canton.get('vaccines',{}).values():
                row_key=native.get('source',{}).get('row');found=keyed.get(row_key)
                number,row=found if found else (None,[])
                records.append({'native_citation_id':f'T01:{row_key}','source_id':'T01',
                    'locator':{'worksheet':'Rules','cell_range':f'A{number}:M{number}' if number else None},
                    'worksheet_cells':row,'formula_cells':original[number-1] if number else [],
                    'quote_match':'source_integrity_mismatch' if 'T01' in mismatches else 'source_unavailable_or_unsafe' if table_path is None else 'worksheet_key_matched' if found else 'worksheet_key_not_found',
                    'source_checksum_sha256':checksums.get('T01'),'source_integrity_status':integrity_status('T01'),'source_kind':'prepared_secondary',
                    'publication_date':None,'effective_from':None,'verification_status':'unverified',
                    'qualified_review_status':'pending','registry_candidate':None})
    snapshot={}
    for relative in ['src/engine.js','data/rules.json','data/cantons.json','data/products.json']:
        p=engine_root/relative
        if p.is_file():snapshot[relative]=sha256(p.read_bytes()).hexdigest()
    return {'runtime_snapshot_sha256':snapshot,'records':records,'active_records':0,
            'match_counts':dict(Counter(r['quote_match'] for r in records)),
            'source_count':len(checksums),'issues':issues,
            'note':'No record is verified, approved or activated by this audit. Exact date metadata and primary-source review remain required.'}
