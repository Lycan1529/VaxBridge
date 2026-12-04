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

## Task 02 verification — 2026-12-04
Executed after backend, pipeline, CLI and privacy changes:

| Command / check | Actual result |
|---|---|
| `.venv/bin/python scripts/validate_contracts.py` | PASS: all 12 unchanged schemas and references |
| `.venv/bin/python -m pytest` | PASS: 274 tests, including 208 empty-engine lookup cases |
| `npm --prefix frontend test` | PASS: 2 unchanged frontend tests |
| `npm --prefix frontend run build` | PASS: TypeScript and Vite build |
| `.venv/bin/python -m scripts.check_privacy` after staging | PASS: no tracked restricted-artifact or configured secret-pattern violations |
| `git diff --cached --check` | PASS |
| Diff from Task 01 under frontend/ and schemas/ | Empty; no shared-contract or frontend modifications |

Observed test-first failures before adding ingestion, registry, engine and pipeline/privacy implementations. Regressions also reproduced future-publication evidence acceptance and the staged-secret guard gap before fixing them. Independent reviewer reproduced the staged-secret flaw, then confirmed both sanitized/deleted-working-copy regressions pass after the fix; no other critical/important issue was confirmed.

New tests use generated non-clinical PDF/XLSX fixtures, no committed binary documents. The committed synthetic integration response contains only unknown outcomes. Network socket connections are blocked during a local extraction/assessment test. Error-envelope tests verify no echo/logging of the synthetic patient marker. Secret-pattern detection is a guardrail, not a proof that arbitrary text contains no confidential information; manual review is still required.

Full source-backed accuracy, real 208-rule coverage, source metadata reconciliation, medical translation and real-device/performance checks remain NOT RUN. Task 02 is partial, as recorded in DATA_VALIDATION_REPORT.md. GitHub CI for the final feature commit has not yet been observed.

GitHub push run 47431671762 passed frontend tests/build but failed before Python dependency installation because setup-python's default cache search did not include requirements-dev.txt. The workflow now lists requirements-dev.txt and requirements-ingestion.txt explicitly as cache dependency paths. This is a CI setup fix, not a test suppression; the corrected run must execute schema, pytest and privacy checks.

## Supplied-catalogue follow-up — 2026-12-04
Observed four failing tests before adding the mixed-catalogue adapter, then ran the complete suite: 278 passed. Twelve shared schemas still validate. Tests cover date-precision preservation, separation of sources/booklets/links, local file availability without verification claims, formulas, duplicate IDs and path traversal. Independent review found no important adapter regressions. Actual user-supplied catalogue inspection found six source references, twelve booklet references and four link references, with none of D01–D05/T01 present locally. Uploaded guide/catalogue/presentation binaries and extracted contents remain ignored; booklet image binaries are not available in this Cloud workspace. Privacy and staged-diff checks are run before commit. No frontend or shared schema files were modified.

Task 02B checkpoint: reran complete pytest suite (278 passed) and twelve-schema validation after local source discovery/catalogue inspection. No production code/schema/frontend changes, no actual-source tests fabricated. Exact upload checksums and source availability report are kept only in ignored local storage. Source-backed accuracy and real 208-pair coverage remain blocked; see TASK_02B_REPORT.md.
