"""Deterministic pipeline for an explicitly authorised local source pack."""
from pathlib import Path
from backend.ingestion.inventory import inventory_sources
from backend.ingestion.documents import extract_pdf
from backend.ingestion.cantonal import inspect_workbook, read_source_metadata

BLOCKING=frozenset({'duplicate_source_id','duplicate_filename','duplicate_content','duplicate_metadata_id',
    'invalid_source_id','missing_metadata_field','invalid_metadata_date','metadata_missing',
    'metadata_mismatch','unsafe_path','missing_file','corrupt_file','checksum_mismatch','unsupported_file_type'})


def run_ingestion(root, records, metadata_path, metadata_sheet, column_maps=None, metadata_profile='canonical'):
    root=Path(root).resolve(); metadata_path=Path(metadata_path).resolve()
    if not metadata_path.is_relative_to(root): raise ValueError('metadata_outside_pack')
    if metadata_profile=='pack':
        from backend.ingestion.pack_metadata import inspect_pack_metadata
        catalogue=inspect_pack_metadata(metadata_path,root)
        metadata={'records':catalogue['source_records'],'issues':catalogue['issues']}
    elif metadata_profile=='canonical':
        metadata=read_source_metadata(metadata_path,metadata_sheet,(column_maps or {}).get('Sources'))
    else:
        raise ValueError('unsupported_metadata_profile')
    inventory=inventory_sources(root,records,metadata['records'])
    documents=[]; cantonal=None
    def blocks(issue):
        if metadata_profile=='pack' and issue['code'] in {'missing_metadata_field','invalid_metadata_date'} and issue.get('field') in {'publication_date','effective_from'}:
            return False  # Raw extraction is permitted; the unresolved date remains reported.
        return issue['code'] in BLOCKING
    blocked={i['source_id'] for i in inventory['issues'] if blocks(i)}
    for record in inventory['sources']:
        if record['source_id'] in blocked or record['extraction_status']!='pending': continue
        path=(root/record['local_filename']).resolve()
        if path.suffix.lower()=='.pdf':
            documents.append(extract_pdf(path,record))
        elif record['source_id']=='T01':
            cantonal=inspect_workbook(path,column_maps)
        record['extraction_status']='extracted_unverified'
    return {'status':'partial_unverified','metadata_reconciliation':('catalogue_fields_only_unverified' if metadata_profile=='pack' else 'canonical_manifest'),'inventory':inventory,'metadata_issues':metadata['issues'],
            'documents':documents,'cantonal':cantonal}
