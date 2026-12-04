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
.venv/bin/python -m pip install -r requirements-dev.txt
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
