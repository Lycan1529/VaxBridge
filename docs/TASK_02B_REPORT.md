# Task 02B — real ingestion report
Latest state: **all six originals available; ingestion operational; independent clinical/legal verification pending**. This supersedes the earlier missing-file checkpoint. No real rule is activated.

## 1. Actual source inventory
| ID | Original available / parsed | Native PDF page records |
|---|---|---:|
| D01 | Yes; vaccination plan | 50 |
| D02 | Yes; federal insurance reference | 21 |
| D03 | Yes; federal commentary | 7 |
| D04 | Yes; industry cantonal overview | 1 (image-only; native text empty) |
| D05 | Yes; RSV bulletin | 12 |
| T01 | Yes; original Excel workbook retrieved read-only through Drive | Not applicable |

Six source identifiers and filenames match the supplied metadata catalogue; six SHA-256 values are computed and stored locally. No upstream checksum manifest was supplied: these establish local byte identity, not publisher authenticity. The linked Drive file is an Office workbook, not a native Google Sheet; its original XLSX was downloaded without conversion or editing. Metadata/version labels are preserved; unresolved publication/effective dates remain null. Matching the catalogue is NOT independent verification of document content or legal applicability.

PDF extraction produces 91 page records, 90 with native text. D04 has an additional local Tesseract OCR sidecar with text/word confidence and source checksum. Only English OCR language data is installed; its German text and table layout require visual verification. OCR is not silently substituted for native text, registered as verified evidence or used to activate a rule. Rotated-text warnings and layout/table/footnote limitations require review even on nonempty pages.

## 2. Actual cantonal coverage
All **208 unique pairs** are extracted (26 cantons × 8 categories, 26 rows per category), with no missing or duplicate pair and no invalid canton/category identifier. All 208 effective permission results remain unknown/unverified; verified coverage is **0/208**.

The actual profile handles README (rather than Instructions), Overview, Rules, Cantons and National_2027. Original cells/formulas and cached values from every sheet are retained. Normalization preserves source references/URLs/dates, general conditions and checks, declared status, prescription wording, dose restrictions and conflicting evidence. Formula results are cached observations, never independently verified legal evidence. Numeric-only minimum-age strings are normalized without losing their original wording.

Reported issues: 440 formula cells requiring review; 32 rows with no stated minimum age; 40 source-date labels not safely parsed as exact dates; 208 unverified general conditions. None of these values are silently converted to negatives, fabricated dates or verified permissions. Missing age may be expected on a row whose declared status excludes pharmacy vaccination; it still remains explicit.

## 3. Candidate-rule review inventory
These are deterministic **passage-review candidates, not interpreted/executable clinical rules**. Windows are selected locally from D01 and D05 (D05 only for RSV); each has exact extracted-text offsets, page, source ID, source checksum, raw version/date fields, a staged evidence ID and disabled activation status. TOC/index/reference hits may be present and must be discarded during review.

| Category | Passage candidates |
|---|---:|
| Influenza | 16 |
| COVID-19 | 14 |
| FSME/TBE | 10 |
| Herpes zoster | 17 |
| Diphtheria/tetanus/pertussis ± polio | 51 |
| Pneumococcal | 34 |
| Meningococcal | 29 |
| RSV | 69 |
| **Total** | **240** |

All 240 have corresponding staged evidence records and were checked against their exact extracted page offsets and source checksums. Patient conditions, age boundaries, intervals, doses and exceptions are explicitly marked requires_interpretation; numeric mentions are raw text cues, not thresholds or calculated schedules. Completing these semantic fields is unfinished clinical knowledge work. No LLM interpreted source text, and no fabricated condition or interval fills a gap. Candidate/evidence records stay in ignored local storage. They are not inserted into the active EvidenceRegistry: unresolved dates, context and meaning require human review first.

## 4. Independently verified / activated rules
**0 verified; 0 activated.** Extraction, catalogue matching, automated structural checks and code review do not confer clinical/legal verification. Use CANDIDATE_RULE_REVIEW.md with team/GSK mentors before curating executable rules and their exact valid-date citations.

## 5. Source conflicts
The workbook reports **two Rules-versus-pharmaSuisse disagreements in NE**, concerning pneumococcal and meningococcal entries. Both source wordings/references are retained locally; no legal outcome was selected. This is an observed workbook disagreement, not independent verification of current cantonal law.

The workbook also declares five follow-up-only entries (GR: 3; VD: 2), which retain their dose restriction separately from permission. These are source assertions, not approved app decisions. Fifty-eight rows explicitly declare secondary-only confirmation; primary-source verification remains incomplete. ZH general conditions/exclusions are preserved but not interpreted into a medical safety policy. No external cantonal legal pages were fetched or treated as verified.

## 6. Remaining uncertainties and dates
Independently check primary canton texts, NE disagreements, GR/VD dose conditions, ZH exclusions, secondary-only rows, PDF tables/footnotes, OCR, exact dates and source versions. Confirm each candidate's conditions/age/interval/dose/exception semantics and suitable pre-2027 insurance evidence.

Freeze remains **2026-12-02**, reference assessment **2026-12-05**, reform effective **2027-01-01**. Existing engine date tests and prospective D02 labeling are unchanged. Extracted federal National_2027/insurance text is not automatically a current clinical/coverage rule. No future insurance rule is applied to December 2026.

## 7. Tests and review
See TESTING.md for fresh command evidence. New synthetic regressions use the observed workbook structure with invented non-clinical cell contents; no restricted fixture is committed. Two local-pack tests validate actual six-file availability/hash shape and the complete unique 208-pair matrix, while asserting all effective permissions remain unknown. These tests skip in CI because the restricted pack is not bundled.

Independent code review identified stale passage/checksum binding, overwritten duplicate Overview rows and discarded cached snapshots. Each received an observed failing regression, a fix and reviewer recheck. No clinical/legal correctness is claimed by this software review.

## 8. Privacy
Originals, catalogue data, PDF passages, normalized rows, OCR output and review candidates remain under ignored data/raw, data/metadata and data/processed. Processing is deterministic/local; no source-content AI API, external OCR, patient records, telemetry or source publication. Code/docs/tests only are committed. Tracked/indexed artifact and secret-pattern checks plus staged-path review are required before push.

## 9. Frontend readiness
No frontend, engine or shared v1 schema changed. The existing unknown-assessment fixture remains the integration fallback until verified rules are explicitly activated. New catalogue/report/candidate structures are internal preparation formats, not proposed API fields. No message to Claude was sent, and its branch was not edited. There is no contract change to route through the team lead.

## 10. Next task
Independent team/GSK clinical/legal review: discard irrelevant passage hits, fill the semantic candidate fields, verify primary passages/versions/dates, resolve NE and incomplete canton checks, then curate a small independently tested rule set. Activate only after this review. The source-access blocker is resolved; the remaining blocker is semantic and source verification. PR #2 stays draft; no merge or deployment.
