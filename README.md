# GSK Vaccine Navigator
Engineering foundation for GSK × START Hack League Zurich 2026. A multilingual vaccination decision-support prototype for Swiss pharmacists.

**Foundation only. No clinical recommendations, verified rules, OCR or insurance decisions are implemented. Never use this scaffold for patient care.**

## Quick start
Requires Node.js 22.12+ and Python 3.12+. Run from the repository root:
```sh
npm --prefix frontend ci
npm --prefix frontend run dev -- --host 127.0.0.1
```
Open the local Vite URL. The shell presents the three planned modules in German or French; it does not collect patient data.

## Validation
```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt -r requirements-ingestion.txt
.venv/bin/python scripts/validate_contracts.py
.venv/bin/python -m pytest
npm --prefix frontend run test
npm --prefix frontend run build
```
No backend server, database, external AI call or paid service is required. Python is used for offline schema tooling only, not approved patient processing. See [architecture](docs/ARCHITECTURE.md).

## Scope and navigation
- [Requirements](docs/REQUIREMENTS.md): three modules, eight vaccine categories, judging priorities.
- [Contracts](schemas/README.md) and [rules specification](docs/RULES_SPEC.md): versioned interfaces, explicit unknowns and evidence.
- [Safety](docs/SAFETY.md), [sources](docs/DATA_SOURCES.md), [open questions](docs/OPEN_QUESTIONS.md).
- [Tasks](docs/TASKS.md), [test evidence](docs/TESTING.md), [decisions](docs/DECISION_LOG.md), [demo plan](docs/DEMO_PLAN.md).
- Existing kit templates and deployment guidance are retained. Product and MVP documents point to the task-specific requirements.

Keep repository private. Restricted data and fictional booklet images must never be committed. Data pack ingestion, clinical rule implementation, patient processing and deployment remain gated by the documented clarifications.

## Task 02: local knowledge infrastructure (partial)
No restricted pack is bundled; real source validation and legal/clinical rules remain blocked. Frontend and v1 schemas are unchanged.
```sh
.venv/bin/python -m pip install -r requirements-dev.txt -r requirements-ingestion.txt
.venv/bin/python -m pytest
.venv/bin/python -m scripts.check_privacy
.venv/bin/python -m scripts.synthetic_assessment
```
The final command prints a synthetic integration response only. Library entry points: backend.ingestion.pipeline.run_ingestion, backend.evidence.registry.EvidenceRegistry and backend.rules.engine.assess_request. These have no network or storage for patient records.

After explicit local source/environment clearance, prepare ignored manifests/header maps and run:
```sh
.venv/bin/python -m scripts.ingest_sources --pack data/raw/pack --manifest data/metadata/manifest.json --metadata-sheet Sources --output data/processed/ingestion.json --authorized-local-processing
```
`Sources` is a synthetic adapter example, not an inspected official sheet name. Use `--column-maps` for canonical→actual header mappings. No CLI automatically marks evidence verified or activates rules. Outputs contain restricted source text and must stay ignored/internal. See [validation report](docs/DATA_VALIDATION_REPORT.md), [data dictionary](docs/DATA_DICTIONARY.md), [evidence registry](docs/EVIDENCE_REGISTRY.md) and [integration contract](docs/API_CONTRACT.md).

## Real supplied pack: Task 02B
All six originals are now accessible locally; 208 unique canton/category rows are normalized and 240 passage-review candidates prepared, with zero verified/activated rules. Restricted files and outputs are ignored and are not part of this clone. After restoring an authorised local pack and an ignored manifest from its catalogue, reproduce preparation with:
```sh
.venv/bin/python -m scripts.ingest_sources --pack data/raw/uploaded-pack --manifest data/metadata/pack-manifest.json --metadata-sheet Sources --metadata-profile pack --prepare-candidates --output data/processed/task02b/real-ingestion.json --authorized-local-processing
```
`pack` preserves unresolved dates and produces unverified raw extraction; it does not relax the evidence/engine gates. D04 native extraction is empty; its separate local OCR sidecar needs visual review. Candidate conditions/schedules remain unparsed. See [Task 02B report](docs/TASK_02B_REPORT.md) before clinical use. No source-backed clinical engine is released by this ingestion step.

## Urgent runtime alignment
JavaScript is proposed as the sole decision runtime; Python remains offline ingestion/evidence/QA plus the preserved reference engine. The new `integration/js-v1-adapter.mjs` maps to unchanged contracts while keeping all unapproved decisions unknown. It is not wired into Claude's React branch yet. See [alignment review](docs/ARCHITECTURE_ALIGNMENT.md), [integration instructions](docs/JS_RUNTIME_INTEGRATION.md) and [Missing Chapter proposal](docs/BOOKLET_SCHEMA_PROPOSAL.md). Native reference tests are mechanical checks, not clinical validation. No clinical rules were activated.

Task 04: see [independent runtime safety ledger](docs/TASK04_RUNTIME_SAFETY.md) for reproduction commands and unresolved release gates. Local mentor packets and citation investigations remain restricted and Git-ignored.

Independent acceptance and demo verification use the [Fenrir QA framework](docs/qa/README.md), including coverage gaps, severity register and exact-build execution instructions. Passing engineering CI is separate from source verification and qualified clinical approval.

Task05 fictional demo integration: see [adapter handoff and local execution](integration/README-demo.md). Restricted bundles remain local; Claude frontend integration and independent browser acceptance remain pending.

Task07 assessment: [minimal conversational extension and evidence gaps](docs/CONVERSATIONAL_EXTENSION.md). Proposal only; no chat service or personalised-output release.

Task08: [joint alignment report and open correction register](docs/qa/TASK08_ALIGNMENT.md). Read-only current-candidate diagnostics are red; owner agreement/corrected revision and independent acceptance remain pending.
