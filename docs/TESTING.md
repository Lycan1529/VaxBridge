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

## Real Task 02B ingestion — latest verification
Executed locally after all observed-profile, candidate-provenance and CLI fixes:

| Check | Actual result |
|---|---|
| `.venv/bin/python -m pytest` | **294 passed**, including two actual-pack tests |
| `.venv/bin/python scripts/validate_contracts.py` | 12 schemas / local references pass |
| `npm --prefix frontend test` | 2 unchanged Vitest tests pass |
| `npm --prefix frontend run build` | TypeScript / Vite production build pass |
| Actual pack CLI with `--metadata-profile pack --prepare-candidates` | 6 sources extracted_unverified; 0 verified rules |
| Local catalogue / source hashes | All 6 readable originals matched by catalogue ID/filename and hashed; rerun against a local checksum-pinned manifest |
| Actual workbook coverage | 208 rows, 208 unique expected pairs, no missing pair; all effective permissions unknown |
| Candidate cross-check | 240 exact extracted-text offset / page / source-checksum links checked locally; 0 interpreted/verified/activated rules |

The actual-source tests skip in CI because original restricted files are not committed; expected CI count is 292 passed / 2 skipped. All other new regressions use invented non-clinical data with the observed workbook's structural shape. No source passages, legal expected answers or real workbook rows are embedded in tests.

Observed red/green regressions cover pack date uncertainty without verification, actual header profile/README alias, missing cells/references, follow-up labels, duplicates/conflicts, digit-only age cells, empty sheet failure handling, missing formula caches, cached/formula snapshot preservation, stale page/checksum/version linkage and new CLI flags. Independent review confirmed the three important fixes and checked the final CLI/local-pack test code without reading restricted sources. No remaining important software finding was reported; this is not clinical/legal review.

D04 is image-only in native extraction. An already-installed local renderer/Tesseract produced an unverified text/TSV sidecar; only English language data was available. OCR accuracy and PDF table/footnote/rotated text accuracy have NOT been verified. Clinical candidate semantics remain unparsed. Primary canton law, actual medical correctness, bilingual medical wording and response-time tests remain unfinished.

Privacy and whitespace guards are run after staging. Frontend, engine and schemas have no diff from the preceding Task 02B checkpoint. Latest commit's remote CI result is reported in PR #2 after observation.

## Urgent Task03 architecture alignment
Native snapshot bf9a6460b809d4dce2b0b8776d5ab405884e01e6 inspected read-only. Final fetched Claude branch 8022bf6b8498a38769b3d1186c43ff80f3f633b8 has no differences under engine/, frontend/src/integration/ or schemas/ from that snapshot.

- Native `node engine/tests/run.js`: **512/512 mechanical checks pass**. Synthetic independent probes nevertheless demonstrate missing-fact assumptions, actionable unverified/conflicting data, unconfirmed future history and invalid-date normalization. This is not clinical validation or safety equivalence.
- Full local Python suite: **309 passed**, including two actual-pack checks. CI omits those restricted files and therefore skips the two pack checks (expected 307 passed / 2 skipped). Alignment tests: **15 passed**, including cross-language validation of v1 assessment/evidence/trace/safety/extraction, all eight unknown categories and protective quarantine of the pinned native defects.
- Twelve existing schemas/reference checks pass. Existing frontend tests (2) and TypeScript/Vite build pass; no frontend source changed. No claim is made that Claude's actual React branch has adopted the adapter.
- Observed red/green regressions: adapter absence, future-D02 citation exclusion, source hash mismatch, metadata/canonical T01 path mismatch, outside-pack symlink, unavailable-source integrity labeling and uncertain extraction preservation.
- Independent software reviewer confirmed adapter/CI protections, identified and rechecked T01 provenance/integrity fixes, and independently reran all15 alignment tests. No remaining important implementation finding reported. No clinical/source qualification was performed by that review.
- Offline native evidence reconciliation:269 references, including21 exact extracted-text quote matches,19 whitespace-only matches,21 unresolved quote matches and208 matching workbook keys. All unverified/inactive. Source/runtime hashes and raw records remain ignored.
- Existing Python engine/safety, frontend, native engine and shared schemas are unchanged. New Python clinical/HTTP drafts were parked outside Git in response to the urgent direction. No new service, package or global skill was installed.

CI now uses an ignored, pinned read-only reference checkout to run the native suite, alongside existing ingestion/schema/privacy/frontend/build checks and new adapter regressions. Restricted source datasets are not copied into this branch. Actual current-commit CI status is reported in the draft PR after observation. Clinical activation and migration remain blocked as documented in ARCHITECTURE_ALIGNMENT.md.

## Task 04 independent safety verification

Local verification: 318 Python tests; 12 schemas; privacy checker; foundation frontend 2 tests and production build; native reference suite 512 mechanical checks. Native safety acceptance remains red (11 unresolved cases); Chromium E2E remains red (2 direct native calls, 0 adapter calls). These intentional acceptance failures are not counted as green regression tests. See [finding ledger](TASK04_RUNTIME_SAFETY.md) for exact revision, commands, privacy and clinical-review limits.

## Fenrir independent QA framework

The four preserved originals under [docs/qa](qa/README.md) define acceptance and demo gates. Traceability covers 49 original and 6 supplementary cases: 37 partial mappings, 18 missing, zero full acceptance passes. Fresh integration execution: 326 Python tests, 12 schemas, privacy guard, foundation frontend 2 tests/build; read-only owner snapshot 8022bf6 native 512 mechanical checks and React 54 tests. Source-dependent clinical expectations remain pending independent sign-off. CI checks framework integrity and adversarial adapter properties; actual browser, visual, accessibility and timing acceptance are separate gates.

## RT audit reconciliation

Use `python -m scripts.prepare_runtime_review --check-map` to validate the separate RT ledger and crosswalk. Ten synthetic preflight tests cover ledger preservation, malformed prerequisites, SHA/checkout/file identity, source containment/checksums and no execution. These are harness engineering checks, not RT01–RT13 runs; the independent ledger remains 0 PASS, 0 FAIL, 2 BLOCKED, 11 NOT RUN. See docs/qa/EXECUTION.md for corrected-build prerequisites and source manifest format.

## Corrected candidate a89e564

Independent route/native tests and full identity checks are documented under docs/qa/executions/a89e564.md. Stronger forged-approval and stale-history/late-OCR controls fail despite mechanical native1021/React65/build and 11-check acceptance passing. Codex338 tests pass against corrected engine root; parser harness RangeError fix has red/green proof and unexpected-TypeError regression. RT baseline is preserved separately; no owner fixes, activation, merge or deployment performed.

## Task05 demo boundary
Executed against pinned frontend/runtime3616d8ec0e53a86b69960987baab6b052d5aab0e: eight source-derived clinical cases across eight categories with DE/FR/EN/IT parity, plus30 date/production/unknown-age controls including both calculation boundaries. Synthetic adapter and bundle/privacy regressions run separately. These are scoped demo verification, not qualified clinical approval or an update to the RT browser ledger. Commands/limitations: integration/README-demo.md.

## Task07 proposal checks
TypeScript declaration check passed for integration/conversation-v0.d.mts using the existing frontend compiler; privacy/framework/RT-map checks passed. No conversational runtime, actual source/language review, browser/load/security or acceptance tests executed. RT ledger remains 0 PASS,0 FAIL,2 BLOCKED,11 NOT RUN. Future checks are listed in CONVERSATIONAL_EXTENSION.md.

## Task08 exact-candidate diagnostics
Read-only frontend1e7b4e47afeba58c473b4cc1347ec179440226fa: native1039/1039,React106/106 and build passed;8source-derived adapter category cases passed separately. New integration probe2PASS/12FAIL; Chromium diagnostics4PASS/3FAIL (synthetic API/OCR, no actual model call). Failures intentionally remain red; no complete joint acceptance or target-device timing claimed. Repro and scoped receipts: qa/TASK08_ALIGNMENT.md.

## Timeline evidence-review boundary
TDD red-to-green executed;14Node review/handoff tests pass,344Python regressions and12schemas/RT-map/privacy checks pass. Two private synthetic TBE/DT histories passed through timeline handoff and the existing real demo adapter against prior source-derived due-date expectations; actual source-image/crop accuracy NOT TESTED. New timeline tests added to CI. Frontend timeline screen,visual source evidence and end-to-end owner wiring remain pending; no personal-output release.

## Release policy components
4TDDrelease properties +14timeline tests pass;8real validated-adapter synthetic fixtures return no personal decisions through release projection.344Python tests,type/framework/RT-map/privacy checks pass. Guard mounting,all actual UI/print/QR/take-home surfaces,shutdown,device access and corrected integrated runtime remain unverified/pendingClaude. Fenrir CV16NOT RUN and originalRTledger preserved; no live external calls.

## Controlled Q&A components
12new TDDcomponent tests withsyntheticprovider pass;combinedrelease/timeline/conversation30tests pass. Tests verify approvedclaim-only rendering,source-role/claimbinding,egressminimisation,permissions,scope,locale/product/policydate,timeout,cancellationandconcurrency. No actualprovider,clinicalapproval,integratedendpoint/UIorFenrirCVacceptance claimed. BlanketQ&Aoff is superseded;optionaloperatorshutdown test remains valid as a control.

Task09C: release/conversation/timeline Node suite 33 passed; eight-category/four-locale synthetic coverage and 96 pending private catalogue selections (all abstained; zero provider calls). Full collected Python suite, 12 schema checks and privacy scan passed. No medical/language approval or frontend acceptance inferred; CV/RT ledgers unchanged. See qa/TASK09C_EDUCATION_CATALOGUE.md.

Task09D: maximum-age regression observed red then green; release/conversation/timeline suite34passed;108private candidate/locale selections abstained with zero provider calls. Python suite,12schemas/privacy/diff checks passed. Complete raw FI API hashes remain distinct from unavailable PDF hashes. No medical/language approval, catalogue activation or integrated acceptance inferred; see qa/TASK09D_EDUCATION_GAPS.md.

Expanded booklet dataset:28raw image checksums/sizes verified;40private source-transcribed records structurally validated;9proposed holdout images uninspected by Codex;14existing timeline tests passed. This is inventory/engineering verification, not expanded extraction or source-region visual acceptance. Fenrir allocation/prior-exposure acknowledgements and second-reader review pending; see qa/EXPANDED_BOOKLET_DATASET.md.

Booklet performance:9synthetic timing/control tests passed; release/conversation/timeline/performance suite43passed. Actual iPad/Safari single/multi benchmark, compression-legibility comparison, provider parallelism and independent accuracy remain NOT RUN; private ledger contains no invented metrics. See qa/BOOKLET_PERFORMANCE.md.
