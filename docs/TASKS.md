# Team execution board
Event timebox and named owners: pending team assignment. Four workstreams are proposals, not assignments to people.

| ID | Workstream | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| F01 | Foundation | Codex | Supplied Task 01 | Scaffold, contracts, tests, docs | Review |
| G01 | Competition/privacy/source clearance | Team lead (unassigned) | Mentor | Resolve OPEN_QUESTIONS and instruction ending | Blocked |
| W1 | Sources and deterministic clinical/safety rules | engine/ (JS) | — | Verified sources; eight categories; escalation and traces | Done in engine/: 8 categories, 61/61 quotes verified, 512 checks; independent pharmacist review open |
| W2 | Cantonal and federal insurance | engine/ (JS) | — | 208 unique combinations; date-effective coverage | Done in engine/: 208 rows from the cantonal table, conflicts shown, reform date 01.01.2027 |
| W3 | Counter Assistant and bilingual explainer | Claude (feature/frontend) | engine/ | Independent outputs; same de/fr assessment | Done: DE/FR/EN/IT identical, explainer with Infovac texts |
| W4 | Booklet correction and integration QA | Claude (feature/frontend) | engine/ | Confirmed synthetic entries; regression and performance evidence | Done: B1–B5, photo reading with review, timings in FRONTEND.md |

Coordinate shared contract edits with all consumers. Integration order: approve contracts → review sources → implement deterministic rules → wire structured context → bilingual output → corrected booklet input → accuracy/safety/performance/demo checks. Do not claim end-to-end clinical functionality from foundation tests.

## Task 02 status
Knowledge infrastructure: implemented/tested on synthetic data, in review on feature/knowledge-base. Actual source ingestion, metadata reconciliation, verified 208-pair coverage and clinical/legal/safety rule activation remain blocked by authorised pack access and review. Claude owns frontend/presentation; no frontend or shared schema edits in this task. Next: provide the local pack/clearance, map actual headers, review evidence and populate the real validation report.

## Latest Task 02B status
Source access and structural ingestion complete: 6/6 originals, 91 PDF page records, 208 unique canton/category rows. Prepared 240 disabled passage candidates with staged evidence; clinical semantics and primary-source verification remain incomplete (0 verified/activated rules). Next owner: independent team/GSK reviewers. Frontend, shared schemas and engine unchanged. See TASK_02B_REPORT.md.

## Status after the engine decision (04.12.2026)
The JavaScript engine is the system's rules engine. Open before the presentation: merge #2 and #3 after team review (trial merge is conflict-free and all checks pass), pitch deck, rehearsal on the presentation laptop, independent pharmacist check of example cases, Infovac permission if the texts are published.
