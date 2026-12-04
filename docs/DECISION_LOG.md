# Decision log
| Date | Decision | Rationale / alternatives | Status |
|---|---|---|---|
| 2026-12-04 | React/TypeScript/Vite shell; Vitest | Small browser-first foundation, no patient input yet | Task 01 technical choice |
| 2026-12-04 | Python offline schema tooling and pytest; no FastAPI runtime | Useful contract validation without assuming patient transport approval | Provisional backend choice |
| 2026-12-04 | JSON Schema 2020-12 v1 with independent decision dimensions | Language-neutral contracts, explicit uncertainty and provenance | Foundation choice |
| 2026-12-04 | No source retrieval, OCR, AI, clinical rules or deployment | Source and privacy/event permissions unresolved | Gate pending mentor/team |
| 2026-12-04 | Preserve starter kit and point product docs at task-specific requirements | Avoid conflicting specifications and preserve templates | Foundation choice |

Earlier generic decision template remains in DECISIONS.md as an entry point. No decision here certifies event compliance or clinical validation.

## Task 02 decisions (2026-12-04)
- Use the explicitly requested synthetic fallback because no authorised pack is local. No Drive retrieval or restricted processing; no real rule activation.
- Use openpyxl and pypdf for lightweight offline XLSX/PDF handling. pypdf replaces provisional PyMuPDF to avoid its licensing/dependency considerations; preserves layout text and pages, not guaranteed PDF table structure. Pandas is unnecessary.
- Use simple lexical all-token retrieval. NeMo Retriever, Nemotron Policy Generator, embeddings and vectors offer no measured advantage with no authorised corpus and add dependencies/privacy review; not installed or used. ETHOS is not a dependency.
- Keep shared schemas/frontend unchanged; provide a Python adapter and synthetic response. No FastAPI, patient server, persistence, network client or telemetry.
- Stack feature/knowledge-base on Task 01's unmerged branch; draft review only, no merges/deployment.
- Apply available cloud skill guidance for planning, test-first cycles, debugging, verification and independent review. Brainstorming instructions were read/evaluated; the detailed implementation spec and its fallback already determine scope. No separate native skill activation API or local registry entries were available; reading instructions is not claimed as native activation. No global skills were modified. Fenrir QA strategy not available.
