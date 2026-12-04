# Source registry and local processing
All expected source originals have now been supplied by the user. Preserve IDs:

| ID | Role | State |
|---|---|---|
| D01 | BAG/EKIF vaccination plan | 50 native pages extracted; unverified |
| D02 | Federal insurance reference, 2027 regime | 21 native pages extracted; unverified |
| D03 | Federal amendment commentary | 7 native pages extracted; unverified |
| D04 | pharmaSuisse secondary canton overview | 1 image-only page; local OCR sidecar unverified |
| D05 | BAG/EKIF RSV bulletin | 12 native pages extracted; unverified |
| T01 | Prepared cantonal workbook | 208 unique rows normalized; unverified |

Source folder reference: https://drive.google.com/drive/folders/145YD_i7z93shqWyIH3jT5joPHTkhI1RD . T01 was retrieved read-only from the user-provided Drive link as its original Office XLSX; no conversion or edit occurred. The supplied source catalogue has six source, twelve booklet and four link entries. Source-copy filenames and exact local hashes remain in ignored storage.

Clinical candidates use D01/D05 only. Insurance must use applicable federal evidence; cantonal decisions require authoritative primary canton evidence. D04 and T01 summaries cannot become verified primary law automatically. Official documents prevail over conflicting summaries; unresolved discrepancies remain explicit.

Freeze 2026-12-02; assessment reference 2026-12-05; federal reform 2027-01-01. Catalogue retrieval dates and version labels are not substituted for missing publication/effective dates. No upstream checksum manifest was supplied; computed local SHA-256 confirms byte identity rather than publisher authenticity.

`inspect_pack_metadata` reads the supplied mixed catalogue; `run_ingestion(..., metadata_profile="pack")` reconciles known catalogue fields and permits raw unverified extraction with unresolved date fields still reported. The default canonical profile stays strict. Integrity failures, duplicate identifiers, unsafe paths and conflicting known metadata continue to block affected sources. Neither profile activates evidence or rules.

Restricted originals and derived text/rows/candidates stay in ignored local data directories. See TASK_02B_REPORT.md and EVIDENCE_REGISTRY.md for review gates.
