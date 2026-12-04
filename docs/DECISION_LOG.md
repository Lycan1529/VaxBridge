# Decision log
| Date | Decision | Rationale / alternatives | Status |
|---|---|---|---|
| 2026-12-04 | React/TypeScript/Vite shell; Vitest | Small browser-first foundation, no patient input yet | Task 01 technical choice |
| 2026-12-04 | Python offline schema tooling and pytest; no FastAPI runtime | Useful contract validation without assuming patient transport approval | Provisional backend choice |
| 2026-12-04 | JSON Schema 2020-12 v1 with independent decision dimensions | Language-neutral contracts, explicit uncertainty and provenance | Foundation choice |
| 2026-12-04 | No source retrieval, OCR, AI, clinical rules or deployment | Source and privacy/event permissions unresolved | Gate pending mentor/team |
| 2026-12-04 | Preserve starter kit and point product docs at task-specific requirements | Avoid conflicting specifications and preserve templates | Foundation choice |
| 2026-12-04 | **The JavaScript engine in `engine/` is the rules engine of the system** | It holds all rules, its 61 quotes match the official PDFs, 512 accuracy checks pass and it runs offline in the browser. A second rule set in Python could give a different answer; the Python tooling feeds and checks instead | **Decided by the team** |
| 2026-12-04 | Local OCR (Tesseract, bundled) for booklet photos; every row needs pharmacist confirmation | No external AI/OCR service; measured on B1–B5 | Implemented (feature/frontend) |
| 2026-12-04 | Patient explainer texts word for word from Infovac, fetched at build time, not committed | Nothing medical written by the team; Infovac requires consent for reproduction | Implemented; permission to request |

Earlier generic decision template remains in DECISIONS.md as an entry point. No decision here certifies event compliance or clinical validation.

## Task 02 decisions (2026-12-04)
- Use the explicitly requested synthetic fallback because no authorised pack is local. No Drive retrieval or restricted processing; no real rule activation.
- Use openpyxl and pypdf for lightweight offline XLSX/PDF handling. pypdf replaces provisional PyMuPDF to avoid its licensing/dependency considerations; preserves layout text and pages, not guaranteed PDF table structure. Pandas is unnecessary.
- Use simple lexical all-token retrieval. NeMo Retriever, Nemotron Policy Generator, embeddings and vectors offer no measured advantage with no authorised corpus and add dependencies/privacy review; not installed or used. ETHOS is not a dependency.
- Keep shared schemas/frontend unchanged; provide a Python adapter and synthetic response. No FastAPI, patient server, persistence, network client or telemetry.
- Stack feature/knowledge-base on Task 01's unmerged branch; draft review only, no merges/deployment.
- Apply available cloud skill guidance for planning, test-first cycles, debugging, verification and independent review. Brainstorming instructions were read/evaluated; the detailed implementation spec and its fallback already determine scope. No separate native skill activation API or local registry entries were available; reading instructions is not claimed as native activation. No global skills were modified. Fenrir QA strategy not available.

## Supplied-pack follow-up (2026-12-04)
Inspect the user-uploaded guide/catalogue/presentation locally, keep originals and extracts ignored, and add a distinct mixed-catalogue adapter rather than coercing raw date/version labels into fabricated publication/effective dates. Leave the curated manifest interface and all frontend/shared schemas unchanged. Do not activate rules from contextual summaries. Source availability remains partial until D01–D05/T01 are supplied. Record device-local and brand-independent presentation constraints for team follow-up; no deployment or frontend edit is authorized by attached reference material alone.

## Real-source processing (Task 02B)
Reuse the existing pipeline with an opt-in pack-metadata profile and a profile adapter for the observed workbook; retain the canonical path and deterministic engine unchanged. Permit raw extraction with explicitly unresolved dates, never verification/activation. Preserve both formulas and cached values and all duplicate disagreements. Prepare exact-offset, checksum-bound passage candidates locally rather than infer clinical rules with an external model. Use already-installed local rendering/Tesseract tools for an unverified D04 OCR sidecar; no packages or external providers added. Independent review findings received regressions and fixes.
