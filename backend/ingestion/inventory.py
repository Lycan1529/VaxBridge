"""Reproducible local inventory. Metadata is supplied, never inferred by AI."""
from collections import Counter
from copy import deepcopy
from datetime import date
from hashlib import sha256
from pathlib import Path
from pypdf import PdfReader
from openpyxl import load_workbook

SOURCE_IDS = frozenset({'D01','D02','D03','D04','D05','T01'})
REQUIRED = ('source_id','title','publisher','document_version','publication_date',
            'effective_from','original_url','local_filename')


def inventory_sources(root, records, metadata_rows):
    root = Path(root).resolve()
    issues, sources = [], []
    def issue(code, source_id=None, field=None):
        issues.append({'code':code, 'source_id':source_id, 'field':field})
    ids = Counter(r.get('source_id') for r in records)
    filenames = Counter(r.get('local_filename') for r in records)
    metadata_ids = Counter(r.get('source_id') for r in metadata_rows)
    metadata = {r.get('source_id'):r for r in metadata_rows}
    hashes, listed = {}, set()
    for sid, count in ids.items():
        if count > 1: issue('duplicate_source_id',sid)
    for sid, count in metadata_ids.items():
        if count > 1: issue('duplicate_metadata_id',sid)
    for row in records:
        sid = row.get('source_id')
        record = deepcopy(row)
        record.update(checksum_sha256=None, extraction_status='blocked', verification_status='unverified')
        sources.append(record)
        if sid not in SOURCE_IDS: issue('invalid_source_id',sid)
        for field in REQUIRED:
            if not row.get(field): issue('missing_metadata_field',sid,field)
        for field in ('publication_date','effective_from'):
            try: date.fromisoformat(row.get(field,''))
            except (TypeError, ValueError): issue('invalid_metadata_date',sid,field)
        if sid not in metadata:
            issue('metadata_missing',sid)
        else:
            for field in REQUIRED:
                if row.get(field) != metadata[sid].get(field): issue('metadata_mismatch',sid,field)
        name = row.get('local_filename')
        if not isinstance(name,str) or not name or Path(name).is_absolute():
            issue('unsafe_path',sid); continue
        target = (root/name).resolve()
        if not target.is_relative_to(root):
            issue('unsafe_path',sid); continue
        listed.add(target)
        if filenames[name]>1: issue('duplicate_filename',sid)
        if not target.is_file():
            issue('missing_file',sid); continue
        digest = sha256(target.read_bytes()).hexdigest()
        record['checksum_sha256']=digest
        if row.get('checksum_sha256') and row['checksum_sha256'] != digest:
            issue('checksum_mismatch',sid)
        if digest in hashes: issue('duplicate_content',sid)
        hashes[digest]=sid
        try:
            if target.suffix.lower()=='.pdf':
                reader=PdfReader(target,strict=True)
                if reader.is_encrypted or not len(reader.pages): raise ValueError()
            elif target.suffix.lower()=='.xlsx':
                workbook=load_workbook(target,read_only=True,data_only=False)
                workbook.close()
            else:
                issue('unsupported_file_type',sid); continue
            record['extraction_status']='pending'
        except Exception:
            issue('corrupt_file',sid)
    if root.is_dir():
        for path in sorted(root.rglob('*')):
            if path.is_file() and path.name!='.gitkeep' and path.resolve() not in listed:
                issue('unexpected_file',field=path.relative_to(root).as_posix())
    return {'sources':sources, 'issues':issues,
            'missing_source_ids':sorted(SOURCE_IDS-ids.keys())}
