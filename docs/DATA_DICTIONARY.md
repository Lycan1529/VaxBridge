# Knowledge data dictionary
Shared schemas/v1 are unchanged. These Python ingestion records are internal preparation formats, not replacement API contracts.

| Record / fields | Meaning |
|---|---|
| Inventory: source_id, title, publisher, document_version, publication_date, effective_from, original_url, local_filename | Explicit metadata supplied in a JSON manifest and compared field-by-field with the metadata workbook |
| checksum_sha256 | SHA-256 of original bytes; optional expected hash mismatch blocks pipeline extraction |
| extraction_status | blocked, pending, extracted_unverified; never implies human verification |
| verification_status | Ingestion always sets unverified, even if a source cell claims verified |
| PDF passage: passage_id, source_id, page, text, metadata | Stable ID based on source/page/text hash; original layout text retained, no translation or generated passages |
| manual_review_required / table_structure | Always true / layout_text_only: tables, footnotes, scanned pages and ambiguous layouts require human review |
| Cantonal normalized row | canton, vaccine_category, permission, minimum_age, prescription, dose_restriction, vaccine_conditions, general_conditions, source_reference, source_date |
| declared_permission / declared_verification_status | Raw workbook assertions retained separately from effective unknown/unverified output |
| general_conditions_verification | Always unverified until independent evidence review; a “verified” cell alone is insufficient |
| locator | Original Rules worksheet and full row range; raw workbook output retains every cell coordinate and formula |
| conflicting_evidence / unconfirmed_assumptions | Cross-worksheet discrepancies and machine-readable validation issue codes |
| Coverage | expected_count=208; present_count counts unique valid canton/vaccine keys, including unverified rows; verified_count remains 0 in ingestion |

Canonical identifiers come from unchanged schemas: 26 Swiss canton abbreviations and eight vaccine enums. Permission: permitted/not_permitted/unknown/contradictory. Prescription: required/not_required/unknown/contradictory. Dose restriction: any/follow_up_only/first_dose_only/unknown. Missing cells stay null, never false.

Canonical Rules headers are the fields above plus verification_status; Cantons uses canton/general_conditions/verification_status; Overview uses canton/vaccine_category/permission. Actual pack headers have NOT been inspected. Supply an explicit canonical→actual column map after approval; unsupported layouts are reported, not guessed. All worksheets, including Instructions and National_2027, are preserved; the latter is not activated as insurance policy.

Metadata workbook adapter requires an explicit sheet name and the inventory metadata headers. Dates must be ISO dates (Excel date cells normalize to ISO). No assumptions are promoted into legal conditions. Review source conflicts before converting normalized rows to shared ClinicalRule/CantonalRule/InsuranceRule objects.

## Pack catalogue profile
The uploaded workbook uses a mixed catalogue of authoritative source files, fictional booklets and external links. `inspect_pack_metadata(path, pack_root)` separates these into source_records, booklet_records and link_records. Its availability report checks only D01–D05/T01 against pack_root and counts existing files without claiming their content is valid. Raw version labels are preserved; publication_date/effective_from are null pending document review. Retrieved-on dates are normalized separately. Formula rows, duplicate IDs, unsafe paths and missing files are reported; no network retrieval or booklet processing occurs. This preparation profile does not change shared v1 schemas or the curated-manifest ingestion pipeline.

## Observed workbook profile and extraction-only mode
The original workbook uses README, Overview, Rules, Cantons and National_2027. The GSK profile maps actual column labels, normalizes the three declared permission categories and numeric-only minimum-age strings, and retains original wording. Effective permission/prescription remain unknown; all records remain unverified. Duplicate Overview rows are grouped rather than overwritten. `rows` preserves formulas and `cached_rows` preserves cached cells from every worksheet; caches are not authority.

`metadata_profile="pack"` permits raw extraction when publication/effective dates are unresolved, while retaining those issues and blocking other metadata/integrity failures. This mode does not make a valid verified citation. The canonical profile remains strict. Candidate preparation requires matching page/source ID, version and SHA-256; record offsets refer to exact extracted text. Internal candidate semantic fields remain requires_interpretation and never alter shared schemas.
