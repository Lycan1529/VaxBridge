# Source registry
Reference only: https://drive.google.com/drive/folders/145YD_i7z93shqWyIH3jT5joPHTkhI1RD
No restricted documents were retrieved or processed during foundation work.

| ID | Source | Status |
|---|---|---|
| D01 | Swiss vaccination plan 2026 | Not retrieved / not verified |
| D02 | KLV Art. 12a reference, effective 2027-01-01 | Not retrieved / future effective |
| D03 | BAG commentary on KLV amendments | Not retrieved / not verified |
| D04 | pharmaSuisse cantonal overview | Not retrieved / not verified |
| D05 | BAG RSV bulletin | Not retrieved / not verified |
| T01 | Cantonal rules workbook | Not retrieved / expect 26 cantons × 8 categories = 208 combinations |

Freeze 2026-12-02. Assessment reference 2026-12-05. Do not change these dates to the machine date. Metadata dates and passage/page references must come from inspected sources; never fabricate them.

Once authorized, ingest only in an approved local environment. Record source ID, document version/date, retrieval date, checksum, reviewer and verification status in ignored local metadata. Preserve original files; normalize into a separately reviewed versioned rule set. Resolve conflicts using official documents and record the resolution. Keep all source content internal; do not commit restricted files or booklet images even to a private repository.

## Task 02 local tooling
`backend/ingestion/` provides inventory, PDF layout extraction, every-worksheet XLSX inspection and explicit metadata/column adapters. No original sources have been processed. Real inventory: 0/6; real cantonal coverage: 0/208. See DATA_VALIDATION_REPORT.md.

Create an explicit local manifest (source_id, title, publisher, document_version, publication_date, effective_from, original_url, local_filename; optional checksum_sha256) only after source access is authorized. Compare it with the actual 04_Sources_metadata.xlsx using its inspected sheet/headers. All manifest/output source data belong in ignored data/metadata or data/processed, never Git. PDF layout extraction cannot guarantee table cells; manual review is mandatory.

## Supplied-material update
The user has now supplied the pack guide, source metadata and presentation plus twelve inline fictional booklet images. The guide/catalogue have been inspected; they do not contain the six referenced authoritative source files. D01–D05/T01 remain unavailable. `backend.ingestion.pack_metadata.inspect_pack_metadata(path, pack_root)` reads this catalogue's layout without guessing publication/effective dates or promoting metadata into verified evidence. Original uploads, checksums and extracted inspection results are kept in ignored local data directories only.
