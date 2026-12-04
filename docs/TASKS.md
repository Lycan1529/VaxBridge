# Team execution board
Event timebox and named owners: pending team assignment. Four workstreams are proposals, not assignments to people.

| ID | Workstream | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| F01 | Foundation | Codex | Supplied Task 01 | Scaffold, contracts, tests, docs | Review |
| G01 | Competition/privacy/source clearance | Team lead (unassigned) | Mentor | Resolve OPEN_QUESTIONS and instruction ending | Blocked |
| W1 | Sources and deterministic clinical/safety rules | Member 1 (unassigned) | G01 | Verified sources; eight categories; escalation and traces | Blocked |
| W2 | Cantonal and federal insurance | Member 2 (unassigned) | G01 | 208 unique combinations; date-effective coverage | Blocked |
| W3 | Counter Assistant and bilingual explainer | Frontend (Claude) | Engine in engine/ | Independent outputs; same de/fr assessment | Review (feature/frontend) |
| W4 | Booklet correction and integration QA | Frontend (Claude) | G01 for OCR / shared rules | Confirmed synthetic entries; regression and performance evidence | Review: manual review flow done, OCR blocked by G01 |
| W5 | Map engine output to schemas/v1 VaccinationAssessment | Codex (proposed) | DECISION_LOG 2026-12-04 | Adapter validated against schemas; UI switches to it via frontend/src/integration | Todo |

Coordinate shared contract edits with all consumers. Integration order: approve contracts → review sources → implement deterministic rules → wire structured context → bilingual output → corrected booklet input → accuracy/safety/performance/demo checks. Do not claim end-to-end clinical functionality from foundation tests.
