# Decision log
| Date | Decision | Rationale / alternatives | Status |
|---|---|---|---|
| 2026-12-04 | React/TypeScript/Vite shell; Vitest | Small browser-first foundation, no patient input yet | Task 01 technical choice |
| 2026-12-04 | Python offline schema tooling and pytest; no FastAPI runtime | Useful contract validation without assuming patient transport approval | Provisional backend choice |
| 2026-12-04 | JSON Schema 2020-12 v1 with independent decision dimensions | Language-neutral contracts, explicit uncertainty and provenance | Foundation choice |
| 2026-12-04 | No source retrieval, OCR, AI, clinical rules or deployment | Source and privacy/event permissions unresolved | Gate pending mentor/team |
| 2026-12-04 | Preserve starter kit and point product docs at task-specific requirements | Avoid conflicting specifications and preserve templates | Foundation choice |
| 2026-12-04 | Frontend built on the React/TypeScript/Vite foundation (branch feature/frontend) | Alternative: keep the plain-JS prototype app. Chosen by the user so the UI follows the shared foundation and review flow | Approved by user; team review via PR |
| 2026-12-04 | Team decision engine added unchanged under engine/ and used as the single source of decisions | Frontend loads engine/src/engine.js and i18n.js from source through frontend/src/integration/engine.ts; no decision logic in components | Proposed – needs backend owner (Codex) review |
| 2026-12-04 | Frontend consumes the engine's native output, not schemas/v1 yet | Engine returns verdict + 4 layers (recommended, covered, canton, doctor); VaccinationAssessment expects clinical/cantonal_permission/medical_order/doctor_required/insurance/safety with verified provenance. Mapping involves regulatory interpretation, so it belongs to the backend owner. Types for the native output live in frontend/src/integration/types.ts | Proposed – contract adapter pending with Codex |
| 2026-12-04 | Production build opens from file:// offline (single classic script, relative paths) | Needed for a counter demo with Wi-Fi off; a standard Vite module build is blocked on file:// | Proposed |
| 2026-12-04 | Booklet photo is shown locally only; no OCR or vision model | OCR/external AI not yet authorised (OPEN_QUESTIONS). Entries come from demo transcriptions or manual entry; uncertain/unreadable/unrecognised entries block the status calculation until the pharmacist reviews them | Gate pending mentor |
| 2026-12-04 | Pre-reform dates (before 2027-01-01): engine shows "patient pays / from 01.01.2027 in pharmacy"; schemas/SAFETY.md expect "unknown" coverage | Conflict surfaced, not resolved by the frontend | Open – team lead / Codex |

Earlier generic decision template remains in DECISIONS.md as an entry point. No decision here certifies event compliance or clinical validation.
