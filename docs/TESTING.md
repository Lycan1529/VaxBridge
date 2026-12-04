# Test evidence — Task 01
Executed locally on 2026-12-04 with Python 3.12.14, Node.js 24.22.3, npm 11.19.1.

| Check | Result |
|---|---|
| `.venv/bin/python scripts/validate_contracts.py` | PASS: 12 Draft 2020-12 schemas; every local reference resolves offline |
| `.venv/bin/python -m pytest` | PASS: 26 tests |
| `npm --prefix frontend test` | PASS: 2 Vitest/jsdom tests |
| `npm --prefix frontend run build` | PASS: strict TypeScript check and Vite production build |
| `git diff --check` | PASS |

Python coverage includes explicit uncertainty vs false, malformed dates/extra fields, eight categories and 26 canton identifiers, independent decision provenance, unverified evidence rejection, future D02 prohibition, inclusive start/exclusive end dates, trace citation/dimension consistency, bilingual assessment linkage and pharmacist confirmation of extraction candidates. Synthetic “verified” records in tests test structural gates only; they are not real verified sources.

Frontend checks confirm that all three modules are labeled planned, no patient text input exists, the medical-use warning is visible, and German/French switching updates module text, warning, pressed state and document language.

## Reproducibility and limitations
Use the README commands with the committed npm lockfile. A local virtualenv was created; the default npm cache was unavailable, so installation used `--cache /tmp/gsk-npm-cache`. CI is configured for Python 3.12 and Node 22; remote execution has not been observed yet. No claim is made about a CI run passing until GitHub reports it.

Not run / not implemented: source-backed clinical accuracy, actual 208-combination cantonal coverage, OCR quality, full patient journey, bilingual medical semantic review, real-browser accessibility/responsive checks, presentation-device rehearsal, privacy/event approval, performance against the <30/60-second target, or deployment. The shell is an informational foundation only; no medical decision engine exists.

## Frontend and engine — feature/frontend, 2026-12-04
Executed in a cloud container with Node.js 22.23.5 and Python 3.12.

| Check | Result |
|---|---|
| `node engine/tests/run.js` | PASS: 412/412 (booklets 50/50, counter 31/31, guardrails 331/331) |
| `npm --prefix frontend test` | PASS: 14 Vitest tests (counter asks before answering, verdicts after answers, identical DE/FR/EN verdicts and citations, citation passage, new-patient wipe, booklet review gate B1, unreadable entry B4 statuses, year-only/unverified flags B3, explainer blocked while questions are open, privacy source scan) |
| `npm --prefix frontend run build` | PASS: strict TypeScript and Vite build |
| `scripts/validate_contracts.py`, `pytest` | PASS: 12 schemas, 26 tests (unchanged) |
| Headless Chromium, `frontend/dist/index.html` opened from file:// with all http(s) requests blocked | PASS: GSK example 55 flu + shingles asks 3 questions, then GIVE_SELFPAY / NOT_RECOMMENDED; FR shows identical verdicts; explainer renders; B4 review → engine statuses match tests/run.js; B4 in counter on 2027-01-15 → TBE and dT covered; 0 network requests, 0 console errors, localStorage/sessionStorage empty after "New patient" |

| axe-core 4 (WCAG 2 A/AA + best practice) on counter, results, explainer, booklet review and booklet assessment | PASS: 0 violations after adding the main landmark and page heading (no colour-contrast findings) |
| Standard question in headless Chromium (age 70, pneumococcal, one answer) | Verdict rendered 84 ms after the last click; the 30-second target is set by the pharmacist's input, not the app |

Not yet done: OCR, mapping to schemas/v1, manual screen-reader test, timing on the presentation device, quote check against the PDFs (needs the data pack locally).
