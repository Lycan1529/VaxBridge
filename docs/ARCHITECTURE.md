# Architecture
Status: provisional technical selection; privacy and event clearance pending.

React + TypeScript + Vite provides a browser-only foundation shell. Vitest tests presentation. Python 3.12, JSON Schema Draft 2020-12 and pytest validate contracts offline. No patient context is accepted or sent anywhere. No database, authentication, Docker, paid services, telemetry or autonomous agent infrastructure.

## Boundaries
```mermaid
flowchart TD
  UI[German/French structured context] --> V[Input validation]
  OCR[Local OCR candidate: not implemented] --> C[Pharmacist correction and confirmation]
  C --> V
  V --> CL[Deterministic clinical rules]
  V --> CA[Cantonal permission rules]
  V --> IN[Date-effective federal insurance rules]
  V --> SA[Safety and escalation]
  EV[Versioned verified source registry] --> CL
  EV --> CA
  EV --> IN
  EV --> SA
  CL --> A[Shared assessment and calculation trace]
  CA --> A
  IN --> A
  SA --> A
  A --> EX[German/French patient explanation]
```
Diagram describes future boundaries; Task 01 supplied schemas, tooling and an informational shell; the Task 02 implementation update below describes the new library boundaries. Explanations may restate validated outputs; language models must never infer authoritative decisions.

## Provisional choices
| Component | Choice / gate |
|---|---|
| Decision runtime | Prefer browser-local deterministic functions; deployment/runtime choice awaits privacy clarification |
| Backend | FastAPI only if patient processing is permitted and needed; no HTTP service in Task 01 |
| Excel | openpyxl preferred for offline workbook ingestion if approved; Pandas unnecessary initially |
| PDF | PyMuPDF candidate after licensing and processing approval |
| Retrieval | Local full-text search over approved local documents; no vectors or external retrieval service |
| Booklets | Local OCR first; external vision requires explicit permission; no implementation yet |
| Contracts | Shared JSON Schema v1; language-neutral, explicit unknown/missing/contradictory states |

Evidence and rules are independently versioned, with inclusive effective_from and exclusive effective_until boundaries. Assessment date is explicit, never silently replaced by wall-clock date. Frontend builds do not include data/raw or data/processed. Generated types are deferred; consumers must validate against shared schemas at boundaries.

Run and validation commands: [README](../README.md). See [API_CONTRACT.md](API_CONTRACT.md) for a proposed local interface, not a network authorization.

## Task 02 implementation update
The planned local Python boundaries now include explicit inventory/PDF/XLSX preparation, in-memory lexical evidence retrieval and fail-closed independent assessment functions. No HTTP service or patient processing approval is implied: all executed inputs are synthetic. The browser shell and shared schemas remain unchanged. pypdf was selected instead of provisional PyMuPDF for this preparation stage; table structure is layout text requiring review. See DATA_VALIDATION_REPORT.md for the real-source blocker.
