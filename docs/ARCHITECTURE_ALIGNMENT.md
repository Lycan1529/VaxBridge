# Single-runtime alignment review
Status: **proposed direction; migration and team-lead approval blocked by safety gaps**.

Inspected Claude's feature/frontend snapshot bf9a6460b809d4dce2b0b8776d5ab405884e01e6, including engine source/data/tests, frontend integration/types and all twelve shared schemas. The native reference suite passes 512/512 mechanical checks; that is not independently verified clinical accuracy. No native engine or frontend file was changed.

## Runtime direction and ownership
JavaScript should become the sole clinical/regulatory runtime, with one adapter into unchanged v1 schemas. Python remains ingestion/normalization, source/evidence preparation, validation, independent QA and the preserved reference engine/tests until migration equivalence is demonstrated. Do not run a second Python clinical service. Task03's uncommitted Python calculation/HTTP drafts were parked outside Git after the urgent instruction; they are not part of this change.

Claude's current React branch invokes the native JS engine directly through frontend/src/integration/engine.ts, using native types rather than v1. That path bypasses the new quarantine adapter. Actual React migration is **not completed** and must be coordinated through the team lead/Claude owner. The standalone adapter is callable and tested but is not wired into Claude's UI. Architecture approval is not implied by reading or copying a snapshot for tests.

## Safety equivalence findings
| Requirement | Native JS observation | Adapter / migration status |
|---|---|---|
| Unknown health inputs | Missing pregnancy/immunodeficiency become negative assumptions | Preserve unknown and quarantine assumptions; core fix required |
| Confirmation/history | Missing verification defaults to stamp; flagged patient-report/uncertain entries still affect status | Unconfirmed/future/duplicate/missing-date inputs cannot reach native evaluation through adapter |
| Dates | Invalid calendar dates roll into another month; year-only becomes Jan 1 | Strict full dates at boundary; no fabricated partial dates; core fix required |
| Approval and integrity | No branch-level rule IDs, qualified approval, explicit activation or evidence hash gate | All decisions remain unknown; caller approval flags ignored |
| Conflicting sources | Disagreement yields a note while a permission/verdict may remain actionable | Independent unknown permission with unresolved-conflict reason |
| Separate outputs | Recommendation/coverage/canton/doctor layers exist, but doctor is medical-order logic; combined verdict is not equivalent to separate safety/doctor/order outputs | Keep six separate v1 outputs; missing doctor-required/safety outputs stay unknown |
| Source applicability | Reform switch exists but per-citation effective/publication intervals not enforced | Future/expired/D02-before-2027 citations excluded; no authoritative conclusions |
| Calculation provenance | Date/interval message codes exist without approved governing rule identity and complete provenance | Calculation observations quarantined; no source-backed due date promoted |
| German/French | Native decision codes are language independent; translations present | Adapter DE/FR equality tested; medical translation meaning not reviewed |

Independent synthetic probes reproduce: action from unverified/conflicting data with no evidence, missing facts assumed negative, future patient-reported doses considered current, and invalid dates normalized. New tests protect the adapter against these defects; they do not certify the native implementation safe. The raw native defects remain owner tasks, not fixed by allowing direct React calls to continue bypassing the boundary.

## Evidence reconciliation
An offline audit reconciled **269 native citation references**: 61 PDF citation IDs plus 208 T01 worksheet keys. Of PDF quotes, 21 match extracted text exactly, 19 only after whitespace normalization, and 21 were not found under those comparisons. All 208 table keys match local workbook rows. A failed text match is not proof a claim is false: layout, ellipses, incomplete quotation or wrong location requires full-page/visual review.

All 269 records remain unverified and inactive. Publication/effective dates and qualified review are unresolved; no complete active registry record is fabricated. Exact native quotes, cell contents, versions, locators, runtime/source SHA-256 and checks against the local ingestion baseline are retained only in ignored storage. Hash equality proves local snapshot consistency, not publisher authenticity. T01 reads use the exact contained, metadata-resolved file whose checksum was checked; unsafe/mismatched paths cannot supply worksheet evidence.

The native branch already tracks source-derived runtime JSON and fictional booklet transcriptions. This change does not duplicate those datasets into this branch. Team lead must confirm permitted version-control treatment or arrange approved generation/sanitization before consolidation.

## Contract adapter and blockers
integration/js-v1-adapter.mjs is a pure, service-free quarantine adapter. It maps structure into VaccinationAssessment, EvidenceCitation, CalculationTrace, SafetyDecision and separate unconfirmed BookletExtractionResult objects, validated by the existing Python validators. It never maps the combined verdict into eligibility, turns an optional recommendation into a negative, invents exact dates, or manufactures a doctor/safety decision.

Definitive mapping is intentionally disabled until the native engine supplies reviewed branch-level rule identity, approval/activation controls, applicable exact evidence, source integrity and the missing safety/order outputs. A free-form verified flag or activationApproved option cannot enable decisions. Current source staging is not a production evidence registry integration.

Known v1/input mismatch: PatientContext contains integer age but no exact birth date; native booklet calculations require birthDate. Pharmacist confirmation is also distinct from the native stamp/signature representation. The adapter does not guess birthdays or signatures; nonempty history is not forwarded until the contract mapping is approved. These are migration blockers, not reasons to rename fields silently.

## Required next task / decisions
1. Team lead approves the single-JS-runtime direction and coordinates native safeguards plus adapter adoption with Claude.
2. Claude/native owner fixes unknown/date/history/approval/provenance/conflict gaps; provide traceable native rule IDs and independent safety/order outputs.
3. Clinicians/regulatory reviewers verify exact passages, dates and scenarios; code review and passing tests do not count as qualified approval.
4. Agree birth-date/confirmation and Missing Chapter metadata extension without changing v1 in place; see BOOKLET_SCHEMA_PROPOSAL.md.
5. Rerun pinned engine, schema and cross-language safety tests before changing the runtime snapshot. Preserve Python reference tests until equivalence is verified. No merge/deployment or clinical activation in this work.
