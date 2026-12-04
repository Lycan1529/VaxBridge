# Task 04 independent runtime safety verification

## Revision and scope

Reference frontend: `8022bf6b8498a38769b3d1186c43ff80f3f633b8`. Native engine SHA-256: `945906f9fafe70139f6ec91ec2f0fdbbfe3ad4f24db03e7687cdaec4ca5eed28`. The documentation branch has no corrective engine/integration diff. A final fetch found frontend `0a0beb188ddc4d1976944e7bee0b581257970a39`: its changes are confined to booklet extraction/review, with no engine or integration change; it is not a native safety correction. Exact corrected-revision validation is **blocked pending Claude's commit SHA**. JavaScript remains the proposed runtime; Python is retained for ingestion, evidence validation and independent testing. No owner engine/frontend modules or shared schemas changed.

## Reproducible finding ledger

| Finding | Status | Evidence / acceptance gate |
|---|---|---|
| Missing pregnancy/immunodeficiency treated as negative | unresolved | synthetic acceptance observes ASSUME_NOT_* |
| Patient report, copied, none and omitted verification counted | unresolved | four synthetic histories yield NOT_DUE |
| Future dose counted | unresolved | 2099 synthetic dose yields NOT_DUE at 2026 assessment |
| Uncertain legibility counted | unresolved | synthetic uncertain dose yields NOT_DUE |
| Invalid calendar and partial date made precise | unresolved | February 31 becomes March 3; year becomes January 1 |
| Unapproved/conflicting evidence actionable | unresolved | empty evidence registry and conflicting synthetic canton yield GIVE_COVERED |
| Independent layers / rule provenance | unresolved | native result lacks required independent v1 evidence decisions/trace |
| React bypasses validated adapter | unresolved | real Chromium run: 2 direct native calls, 0 adapter calls; GIVE_SELFPAY rendered |
| Citation location investigation | fixed for investigation only | all 21 investigated; 17 discontinuous, 3 exact, 1 normalized with second extractor; clinical verification still pending |
| Qualified clinical verification / activation | blocked | zero independently verified rules; no activation permitted |
| Per-source effective/publication dates, pre-2027 D02 clinical use | unresolved | incomplete native metadata; adapter excludes unsupported evidence; independent positive oracle awaits mentor review |
| DE/FR clinical equivalence | blocked | translation-key tests are not clinical equivalence; adapter quarantine tests preserve unknown for all eight categories |
| Missing Chapter schema agreement | blocked | backward-compatible sidecar proposal ready; Claude/team-lead acknowledgement pending |
| Restricted parser diagnostics | fixed | sanitized CLI failure and suppressed diagnostics, synthetic regressions |
| Runtime-data redistribution permission | blocked | authorization to process locally does not establish permission to publish derived JSON or booklet transcriptions |

Native acceptance is deliberately **red**, not a passing clinical suite. It exits nonzero on unresolved/blocked requirements. Malformed response/API checks fail closed; a regression prevents a null-output stub from receiving a safe result. These tests assert safety invariants, not clinical answers inferred from unverified rules.

## Reproduction

Use a read-only reference checkout at the exact recorded SHA. Set `GSK_JS_ENGINE_ROOT` to its absolute engine directory:

```
GSK_JS_ENGINE_ROOT=/absolute/reference/engine node tests/alignment/runtime-acceptance.cjs
GSK_REACT_ROOT=/absolute/reference/frontend node tests/alignment/react-adapter-e2e.cjs
```

Browser test requires the reference frontend's existing npm dependencies, Playwright and Chromium. It uses only test-time Vite instrumentation; native instrumentation must install successfully, browser errors block acceptance, adapter calls must be observed, direct native calls must be zero, and unapproved results must render NEED_INFO. This does not implement a frontend fix. Changed instrumentation seams must be reviewed, not silently accepted.

```
.venv/bin/python -m scripts.investigate_citations --audit data/processed/task04/citation-audit.json --pack data/raw/uploaded-pack --output data/processed/task04/citation-investigation.json
.venv/bin/python -m pytest -o addopts='' -q
.venv/bin/python -m scripts.validate_contracts
.venv/bin/python -m scripts.check_privacy
```

## Evidence and mentor review

All six source records reconciled locally; 208 unique canton/vaccine records reproduced. The 21 previously unresolved quote matches were re-examined against hash-matched PDFs using pypdf and pdftotext. Results preserve original locators and distinguish normalization and omissions from verbatim quotation. Located text is not authorization, clinical verification or publisher authenticity.

Three highest-priority private packets cover influenza age/risk, TBE clinical-versus-insurance authority and reform/medical-order boundaries. They include original citation passages, full supporting page, source hashes, pending human status and null independent expected answers. Reviewers must establish exact conditions, exceptions, intervals, source version/effective dates and boundary answers before approval. These packets remain in ignored `data/processed/task04/mentor-packets.zip`; no excerpts are published here.

## Permissions and reproducibility

Re-running Claude's existing `build_cantons.py` in an isolated scratch tree against actual T01 produced byte-identical JSON: SHA-256 `704bf948a10a8b17da0ab3b901a5de222f70687b32b8ee8dc36067077e14e7c9`, 26 cantons × 8 vaccines. This establishes reproducibility for this frozen input only. Clinical rules/products are manually curated; compilation into data.js is not independent rule verification. Runtime source-derived JSON and fictional booklet transcriptions already exist on Claude's branch; publication permission remains unestablished. Infovac generated text is excluded there pending rights-holder permission. Do not bundle restricted artifacts into this PR.

Restricted inputs/derived outputs remain Git-ignored; no external AI source processing was performed by this task. Existing adapter activation/provenance gates remain unchanged. No rules activated, merge or deployment performed.

## Next handoff

Claude supplies the native fixes and validated-adapter React seam, plus exact commit SHA. Team lead acknowledges the sidecar proposal and establishes derived-data publication permissions. GSK mentors independently verify the private priority packets. Then repeat strict acceptance against that exact revision and record each finding separately; mechanical test counts do not override any red safety gate.

## Verification receipt

Local suite: 318 Python tests passed; 12 schemas and privacy checks passed; foundation frontend 2 tests and build passed; native reference mechanical suite 512 checks passed. Independent review rechecked test-gate fixes with two malformed/unsafe stub regressions and reported no remaining important findings in this change. This is not clinical approval. GitHub Actions passed for implementation commit `4adc89cbc6557b79bb91b0bbb9f18e692ee60901`: https://github.com/Lycan1529/gsk-vaccine-navigator/actions/runs/47446410638. Strict native and browser acceptance remain unresolved as above.
