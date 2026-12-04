# GSK Vaccine Navigator
Prototype for GSK × START Hack League Zurich 2026 ("The Trusted Vaccine Navigator"). It helps a Swiss pharmacist answer in under 30 seconds: is this person due for a vaccination, which one, and may this pharmacy give it in this canton?

**Prototype with fictional data only. Not for patient care. The pharmacist decides; the tool gives no diagnosis and no brand recommendation.**

## What works today
- **Counter assistant:** age, canton, date and the vaccines asked about → one answer per vaccine (give, insurance pays / give, self-pay / refer to a doctor / not recommended / not due / need one more answer). Each answer is split into four layers: recommended, covered by basic insurance, allowed in this canton, doctor needed. It shows the exact source passage (document, version, date, page) and a "Show calculation".
- **Missing or conflicting information:** the tool asks instead of guessing (e.g. risk factor, immunodeficiency, booklet available). Cantonal conflicts are shown: cantonal law prevails over pharmaSuisse, older or general cantonal texts are flagged.
- **Booklet reader (Part B):** the five fictional booklets B1–B5, or a photo read on the device. Every row read from a photo is uncertain until the pharmacist confirms or corrects it. Status per vaccine: up to date, booster due, catch-up, information missing.
- **Patient explainer (Part A):** the same answer in plain words, plus the disease and its known side effects word for word from Infovac (DE/FR/IT), printable.
- **Languages:** German, French, English and Italian; tests check that the decisions are identical in all four.
- **Privacy:** runs entirely in the browser, offline. Nothing is stored or sent; "New person" clears everything.

## How it is built
- **Rules engine: `engine/` (JavaScript)**, decided by the team on 04.12.2026. Explicit rules in `engine/data/rules.json`, the cantonal table in `engine/data/cantons.json`, products in `engine/data/products.json`; no language model makes decisions. All 61 quoted source passages were checked word for word against the official PDFs (`engine/scripts/check_quotes.py`), and 512 accuracy checks pass (`engine/tests/run.js`).
- **App: `frontend/`** (React, TypeScript, Vite). Loads the engine unchanged; the only caller is `frontend/src/integration/engine.ts`.
- **Backend tooling: `backend/`, `scripts/`, `schemas/` (Python).** Offline ingestion of the data pack, evidence candidates, the shared v1 JSON Schema contracts and privacy checks. It does not make vaccination decisions; its rule set stays empty on purpose so that the system has one source of answers.

Details: [frontend and engine](docs/FRONTEND.md), [architecture](docs/ARCHITECTURE.md), [demo plan](docs/DEMO_PLAN.md), [decisions](docs/DECISION_LOG.md).

## Run it
Requires Node.js 22.12+ (Python 3.12+ only for the backend tooling).
```sh
npm --prefix frontend ci
npm --prefix frontend run patient-info   # optional, needs internet: Infovac texts for the patient explainer
npm --prefix frontend run build
npm --prefix frontend run preview        # open the address it prints, e.g. http://localhost:4173
```
For development with live reload: `npm --prefix frontend run dev`. Without a server, `frontend/dist/index.html` also opens directly (works offline); only photo reading needs `preview` or `dev`.

## Validation
```sh
npm --prefix frontend test               # engine accuracy checks + app tests
npm --prefix frontend run build
python3 engine/scripts/check_quotes.py <folder with the D01–D05 PDFs>
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt -r requirements-ingestion.txt
.venv/bin/python scripts/validate_contracts.py
.venv/bin/python -m pytest
.venv/bin/python -m scripts.check_privacy
```
No server, database, external AI or paid service is needed.

## Scope and navigation
- [Requirements](docs/REQUIREMENTS.md), [contracts](schemas/README.md), [rules specification](docs/RULES_SPEC.md).
- [Safety](docs/SAFETY.md), [sources](docs/DATA_SOURCES.md), [open questions](docs/OPEN_QUESTIONS.md).
- [Tasks](docs/TASKS.md), [test evidence](docs/TESTING.md).

Keep the repository private. The GSK data pack (PDFs, workbook, booklet photos) and the fetched Infovac texts are never committed.

## Backend tooling — Task 02: local knowledge infrastructure
No restricted pack is bundled. This Python tooling prepares and checks evidence; vaccination decisions come from the JavaScript engine in `engine/` (see above).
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
`pack` preserves unresolved dates and produces unverified raw extraction; it does not relax the evidence/engine gates. D04 native extraction is empty; its separate local OCR sidecar needs visual review. Candidate conditions/schedules remain unparsed. See [Task 02B report](docs/TASK_02B_REPORT.md) before clinical use. This ingestion step does not activate rules in the Python engine; the decisions of the system come from `engine/`.
