# Knowledge Base Implementation Plan

> **For agentic workers:** execute task-by-task in this session using test-driven-development and verification-before-completion. The supplied Task 02 explicitly requests implementation and the synthetic-data fallback; no source access or extra product scope is inferred.

**Goal:** Local, reproducible ingestion, evidence lookup and fail-closed assessment interfaces without restricted data.
**Architecture:** Python library boundaries reuse unchanged v1 JSON contracts. Explicit metadata/header adapters feed local inventory, PDF and XLSX extraction. Nothing extracted is auto-verified; only explicitly activated, reviewed rules can yield definitive outputs.
**Tech Stack:** Python 3.12, pytest, jsonschema, openpyxl, pypdf. No server, AI or database.
**Spec:** User-supplied GSK Vaccine Navigator Task 02, sections 1–18; shared docs/ARCHITECTURE.md and schemas/v1.

## Global constraints
- No frontend or shared schema changes, merges or deployment.
- No authorised local source pack exists: use generated synthetic non-clinical files only, never commit binary fixtures.
- Preserve D01–D05/T01, eight categories, 26 cantons, 208 expected pairs.
- Explicit assessment date; D02 cannot support pre-2027 decisions; future regimes clearly marked prospective.
- No persistent patient data, logs or external network requests from ingestion/engine.

## Review focus
1. Corrupt files, path escape and duplicate IDs must report errors without leaking content.
2. XLSX formulas, unknown headers and unverified general conditions must not become permissions.
3. Empty/ambiguous/conflicting source passages must not become verified evidence.
4. Missing context, mixed rule conflicts and out-of-period provenance must fail closed independently.
5. Tracked restricted artifacts and fixture outputs must be blocked without inspecting real patient inputs.

### Task 1 — Inventory, PDF and workbook ingestion
Files: backend/ingestion/{inventory,documents,cantonal}.py; tests/knowledge/test_ingestion.py; requirements-dev.txt.
Interfaces: inventory_sources(root, records, metadata_rows) -> {sources, issues}; extract_pdf(path, metadata) -> {passages, issues}; inspect_workbook(path) -> {sheets, rows, normalized_rules, coverage, issues}.
- [x] Write failing tests for checksums/metadata/missing-corrupt-duplicate files, local-only paths, PDF page layout and review status, all 208 keys, worksheet contradictions/formulas/unverified general conditions.
- [x] Run targeted pytest; confirm missing implementation failures.
- [x] Implement explicit column mapping, content-preserving unverified extraction, deterministic reports.
- [x] Run targeted and existing tests; commit the independently testable ingestion deliverable.

### Task 2 — Evidence registry
Files: backend/evidence/registry.py; tests/knowledge/test_registry.py.
Interfaces: EvidenceRegistry(records).get(id, verified_only=False), search(text), supports(rule, assessment_date).
- [x] Test exact lookup, local lexical search, duplicates and unverified/future/secondary evidence handling before implementation.
- [x] Implement in-memory registry and compatibility projection to EvidenceCitation.
- [x] Validate shared schemas and run tests; commit.

### Task 3 — Engine and frontend adapter
Files: backend/rules/{engine,conditions}.py; backend/safety/policy.py; tests/knowledge/test_engine.py; scripts/synthetic_assessment.py.
Interfaces: Engine(registry, rules=(), activated_rule_ids=()).assess(context, category) -> VaccinationAssessment; assess_request(...) -> success/error adapter; context remains in memory only.
- [x] Test empty 208-key lookup matrix, missing/contradictory/unconfirmed context, date boundaries, NE conflicts, GR/VD synthetic follow-up restrictions, ZH synthetic exclusions and incomplete verification. Expected real legal conclusions remain unknown; synthetic logic tests assert mechanics only.
- [x] Implement independent dimension evaluators, missing-information codes, trace/citation linkage, verified activation and safe errors.
- [x] Generate schema-compatible synthetic integration fixture and document status mappings without renaming contracts.
- [x] Run full suite and commit.

### Task 4 — Privacy, documentation and review
Files: scripts/check_privacy.py; tests/knowledge/test_privacy.py; .github/workflows/ci.yml; docs/{DATA_DICTIONARY,EVIDENCE_REGISTRY,DATA_VALIDATION_REPORT,API_CONTRACT,DATA_SOURCES,RULES_SPEC,DECISION_LOG,OPEN_QUESTIONS,TESTING,TASKS}.md; README.md.
- [x] Test tracked restricted binaries, data artifacts, secret names, and network-free processing before guard implementation.
- [x] Add CI checks and concise CLI/integration documentation; record actual pack coverage as 0/208, not synthetic coverage.
- [x] Run schema validation, complete pytest suite, unchanged frontend tests/build, privacy guard and diff checks.
- [x] Request independent code review under requesting-code-review skill; fix important findings.
- [x] Push feature branch, open draft PR stacked on Task 01; do not merge. Report partial completion and source-access blocker.

## Execution outcome
Implemented in controlled test-first stages. Real-source requirements remain blocked, not checked off as actual data validation. Independent review found a staged-secret scanning gap; two red/green regressions now cover it and reviewer recheck confirmed the fix. Final results are recorded in docs/TESTING.md and DATA_VALIDATION_REPORT.md.
