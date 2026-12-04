# Existing native JavaScript / React test mapping

This supplements the locally validated [traceability report](TRACEABILITY.md). Owner files are not copied or modified. Reference inspected: frontend `8022bf6b8498a38769b3d1186c43ff80f3f633b8`; later booklet-only owner commit `0a0beb188ddc4d1976944e7bee0b581257970a39` needs its own independent execution. CI deliberately retains the previously audited native snapshot `bf9a6460b809d4dce2b0b8776d5ab405884e01e6`. Do not silently change that pin or equate green native assertions with approved expectations.

| Existing file/group or test title | Fenrir cases | Partial coverage / missing evidence |
|---|---|---|
| engine/tests/run.js: Booklet reader (statuses, due dates, flagged entries), 50 checks | V01–V08, C02–C04, B03, B06 | Existing hand-curated answers; no qualified independent clinical sign-off. Unconfirmed/future-history safety counterexamples remain red independently. |
| engine/tests/run.js: Counter questions (traps, change-one-fact, canton edge cases), 35 checks | V01–V08, J02–J05, F01–F03, S01 | Branch mechanics only; no independent oracle or comprehensive boundary dates. |
| engine/tests/run.js: Guardrails (locale completeness, citation resolution), 427 checks | E01–E02, L01–L02 | Resolving an ID/translation key is not exact passage applicability, semantic parity or qualified evidence. |
| frontend/src/App.test.tsx: “asks instead of guessing…”, “gives the engine verdicts once the questions are answered” | AC01, S01, F03 | Component behavior; raw native engine bypass means actual safe adapter journey unresolved. |
| frontend/src/App.test.tsx: “shows the same decisions in German, French, English and Italian”, “opens a citation…” | E01, L01–L02 | Mechanical comparison; fluent/source-approved semantic and citation review missing. |
| frontend/src/App.test.tsx: “New patient” wipes the consultation; “highlights exactly what changed…” | C04, S03, P01, P03 | DOM reset only; actual storage/network/late async isolation needs browser receipts. |
| frontend booklet tests: “does not use an uncertain entry until the pharmacist reviews it”, “never fills in an unreadable entry”, “turns photo text into unconfirmed rows…” | B02–B05, QA-X03, QA-X05 | Structured fixtures/component checks; held-out image transcription and full correction provenance absent. |
| frontend extract tests: “never returns a future date”, “does not invent a product from noise”, “marks every candidate uncertain and unconfirmed…” | C03, B02–B03, QA-X04 | Text parsing only. Not image accuracy or native-history confirmation equivalence. |
| frontend explainer tests: source links/text and open-question gating | L03, S02 | Template assertions; fluent independent review and publication permission remain separate. |

Owner dependencies: existing React/Vitest/jsdom and native UMD test runner; read-only actual-browser harness additionally uses existing Vite, Playwright and Chromium. No new production dependency. Claude must coordinate adapter adoption, exact birthday/confirmation mapping, physical-page/correction metadata and browser test observability before these cases can close. Test title locations are descriptive because the reference is outside this branch; inspect the exact owner revision before selecting tests.
