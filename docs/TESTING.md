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
