# VaxBridge — Testing & Validation Showcase

**Evidence consolidated: 5 December 2026 · Engineering verification is not clinical approval or application acceptance.**

VaxBridge has reproducible engineering checks, source-provenance controls and independent failure evidence. The recorded component CI is green; the last independently probed frontend still has unresolved integration findings. Personalised vaccination, referral and insurance outputs remain **NO-GO pending independent acceptance**. Only authorised fictional demonstration data and permitted evidence content may be processed.

## Presentation highlights

- **Latest documented CI: successful.** 343 Python tests passed, 43 Node component tests passed, and 2 foundation frontend tests passed; TypeScript/Vite build succeeded. Two source-dependent Python tests were skipped because restricted originals are absent from CI.
- **Evidence identity and traceability:** six source records, 208 unique canton–vaccine pairs and 240 passage-candidate links were checked locally. These counts describe ingestion/provenance, not 208 clinically or legally approved decisions.
- **Independent testing exposes limitations:** the last exact frontend integration probe reports 2 passes and 12 failures. Passing component CI did not hide these failures.
- **No invented user or device results:** actual human usability testing, actual iPad/Safari extraction performance and a final integrated Fenrir acceptance pass are not evidenced.

The standalone patient portal is excluded from final integration scope. Consultation-led Patient Explainer and its safety controls remain in scope. Future Vision is a separate simulation.

## Reading the results

**Executed** counts completed tests/checks, including failures. **P/F/B/NR** mean passed, failed, blocked and not run. “—” means not recorded or not meaningfully graded, never an assumed pass. Skipped CI tests are shown under NR with their reason. Rows use different units and sometimes overlapping suites: **do not add them into a single project pass rate**. Historical failures remain associated with their inspected revision until independently retested.

Dates below are execution dates only where recorded. A receipt/commit date is explicitly labelled when the execution itself has no timestamp. Environments, owners and source limitations are part of the evidence.

## 1. Automated engineering verification

Latest documented CI source revision: [`33809f864d019aaa46b6df23a949798fd4419073`](https://github.com/Lycan1529/VaxBridge/commit/33809f864d019aaa46b6df23a949798fd4419073). This is the clinical-rules documentation/component branch, **not the final integrated frontend candidate**. The preceding merge changed only README relative to that branch's previous head.

[GitHub Actions run 47560097241 — Foundation checks](https://github.com/Lycan1529/VaxBridge/actions/runs/47560097241) completed successfully. Both contracts and frontend jobs were read back from GitHub, including their existing logs. Execution: **5 December 2026, approximately 20:31 Zürich time**; Ubuntu 26.04 GitHub-hosted runners, Python 3.12.16, configured Node 22; frontend uses Vitest/jsdom. No CI rerun was commissioned for this showcase.

| Test group / unit | Executed | P | F | B | NR | Evidence and limitation |
|---|---:|---:|---:|---:|---:|---|
| Python engineering tests |343|343|0|0|2 skipped|345 collected; two restricted-pack checks unavailable in CI. Includes ingestion, contracts, source gates, safety and privacy regressions. [Contracts job](https://github.com/Lycan1529/VaxBridge/actions/runs/47560097241/job/145799143139) |
| Timeline + performance Node tests |23|23|0|0|0|14 review/handoff tests +9 injected-clock performance tests. Not OCR accuracy or measured device speed. Same contracts job. |
| Release + controlled Q&A Node tests |20|20|0|0|0|4 release projections +16 synthetic-provider conversational checks. No live provider or real medical expected-answer approval. Same contracts job. |
| Frontend foundation tests |2|2|0|0|0|Vitest/jsdom, not real-browser or full Claude frontend acceptance. [Frontend job](https://github.com/Lycan1529/VaxBridge/actions/runs/47560097241/job/145799143418) |
| TypeScript/Vite build command |1|1|0|0|0|Build success proves compilation, not functioning integration. Same frontend job. |
| JSON Schema/reference validation |12|12|0|0|0|Offline shared schemas/local references resolve. Same contracts job. |
| Native reference mechanical checks |512|512|0|0|0|Different pinned runtime: `bf9a6460b809d4dce2b0b8776d5ab405884e01e6`. The runner's “accuracy” label is mechanical fixture agreement, not clinical accuracy. Same contracts job. |
| Privacy scan command |1|1|0|0|0|Tracked/indexed artifacts and configured secret patterns; not a comprehensive privacy/security certification. Same contracts job. |

The same workflow also reports successful adapter, QA crosswalk and RT-map steps. Their success is retained without inventing additional individual test counts. QA crosswalk coverage remains **37 partial /18 missing**, not 55 completed acceptance passes. Historical development-stage results are in [TESTING.md](../TESTING.md); current workflow commands are in [ci.yml](../../.github/workflows/ci.yml).

## 2. Clinical rules and boundary cases

| Record | Revision / date / environment | Executed | P | F | B | NR | Scope and limitation |
|---|---|---:|---:|---:|---:|---:|---|
| Source-derived demonstration cases |Runtime `3616d8ec0e53a86b69960987baab6b052d5aab0e`; adapter `66dccd7d8611455fd54300cb455684146387b43e`; Task05 report,5Dec2026; local Node/private hashed bundle; exact execution timestamp unrecorded|8 cases|8|0|0|0 within these8|One case per mandatory category; fictional demo interpretation, not qualified clinical approval or integrated UI acceptance. |
| Demo date/production/unknown-input controls |Same runtime/bundle/date/environment|30 controls|30|0|0|0 within these30|Eight unknown-age, eight production-gate, eight service-date controls; six before/on/after boundaries for TBE and adult dT. |
| Other prepared clinical age/component cases |Same Task05 inventory|0 complete assessments evidenced|0|0|—|Count not recorded|Prepared cases cannot be promoted into executed results. |

Sources: [existing demo adapter execution report and commands](../../integration/README-demo.md), [demonstration scope](../qa/DEMONSTRATION_SCOPE.md), [clinical/source review preparation](../TASK_02B_REPORT.md). The eight-case language comparisons and30controls overlap these rows; no extra “clinical accuracy” percentage is calculated. The 1January2027 insurance boundary and independent service date are tested properties, not authorisation to issue personalised coverage while NO-GO remains.

## 3. Evidence and citation validation

Task02B/Task04 local Python, pypdf/pdftotext and checksum-pinned private originals; reports prepared during4–5Dec2026. Individual raw-check execution timestamps/application commits are not recorded in those reports. These are **source/dataset revisions**, not tests of a final application executable.

| Evidence group / unit | Executed | P | F | B | NR | Recorded conclusion |
|---|---:|---:|---:|---:|---:|---|
| Original source reconciliation/hash records |6|6 structural matches|0 reported|—|—|D01–D05/T01 accounted for; publisher authenticity and clinical/legal meaning are separate. |
| Canton–vaccine pair coverage checks |208|208 unique expected pairs|0 missing pairs|—|—|26×8 matrix complete structurally; source conflicts and primary-law verification remain. |
| Passage-candidate linkage checks |240|240 offset/page/hash links|0 reported|—|—|Extracted, disabled review candidates; not240approved rules. |
| Previously ambiguous PDF citations |21 investigations|Not pass-graded|Not failure-graded|Clinical review pending, uncounted|0 uninvestigated of21|3exact,1normalised,17discontinuous matches. Location investigation completed; discontinuous text is not a verbatim contiguous quotation. |
| Education clearance |0 completed approval executions evidenced|0 approved/active claims|0 claimed failures|Unquantified review/rights gates|Not enumerated|27frozen candidates; source correspondence does not grant language, display, model-processing, print or QR permission. |

Evidence: [Task02B report](../TASK_02B_REPORT.md), [Task04 citation findings](../TASK04_RUNTIME_SAFETY.md), [Task09D source/claim reconciliation](../qa/TASK09D_EDUCATION_GAPS.md). Restricted passages, source documents and derived candidate datasets are intentionally absent here. New-source editions with month-only precision retain that precision; unavailable PDF hashes are not substituted by API/HTML hashes labelled as PDFs.

## 4. Integration regressions — failures remain visible

These diagnostics use the existing harnesses, not a newly commissioned audit. Execution date:5Dec2026 where recorded in the report; exact receipt timestamps are absent. Cloud Linux/Node for static and synthetic middleware probes; real Chromium automation for browser receipts. All provider/OCR responses in these runs were synthetic.

| Inspected revision / record | Executed | P | F | B | NR | Important interpretation |
|---|---:|---:|---:|---:|---:|---|
| `c8476391ad3ba27a1e6f2a98a5dbd34c8c2525e2` final integration probe |14|2|12|0|0 within this diagnostic set|8static patterns +6synthetic middleware checks; exit1. Four middleware failures reproduce unsupported prose acceptance, unbound client sheet forwarding, sensitive error logging and malformed-Origin handling. Not a final accepted candidate. |
| `1e7b4e47afeba58c473b4cc1347ec179440226fa` historical Chromium diagnostic |7|4|3|0|0 within this set|Automated Chromium156.0.8078.79; synthetic API/OCR. Includes native bypass/stale-language failures; not live extraction. |
| `a89e564fad7a5e3f88aca13e9ad8f5ffcb8964d2` Codex RT candidate assessment |5 terminally classified cases|1|4|8|0|13case ledger; blocked cases may contain partial probes but are not full passes. Node24.22.3/Chromium156.0.8078.79. Execution timestamp absent; receipt committed5Dec2026. |

Read the [exact c847639 receipt](../qa/executions/final-integration-c847639.json), [Task08 browser receipt](../qa/executions/task08/browser.json), [a89e564 report](../qa/executions/a89e564.md) and [existing integration register](../qa/task08-integration-defects.json).

**Scope adjustment:** INT08-04's standalone-patient-portal/assessment-independent education requirement is excluded from final integration acceptance by team-lead decision. The14-check/7-check historical receipts remain unchanged; they include that obsolete-scope diagnostic and must not be advertised as12/3current in-scope blockers without reviewing applicability. The other failures are not cleared by this exclusion. No new corrected integrated revision has been independently accepted in the available records.

## 5. Privacy, safety and multilingual consistency

| Test group | Revision / date / environment | Executed | P | F | B | NR | Limitation |
|---|---|---:|---:|---:|---:|---:|---|
| Controlled Q&A + release guards |`33809f8…`;5Dec2026; CI Node22, synthetic claims/provider|20 tests|20|0|0|0|Covered above; claim/citation/locale/channel gates, unknown product/population, service dates, timeout, cancellation, stale replies, concurrency and NO-GO projection. Helpers must still be correctly mounted in the integrated application. |
| Four-language demo parity |Runtime `3616d8e…` + adapter `66dccd7…`; Task05 report; local Node|8 case comparisons across DE/FR/EN/IT|8|0|0|0 in this matrix|Same source-derived cases as clinical table, not8additional medical approvals. Consistent IDs/dates/statuses are not independently approved translated medical wording. |
| Frozen education catalogue fail-closed selections |Task09D at `c8a52d02e1f491e2ad2ea05a1c2f3e17be138522`;5Dec2026; private catalogue/local Node|108 candidate/locale selections|108 abstentions|0|0|0 in this probe|27×4; zero provider calls and zero enabled claims. Safe abstention, not successful educational answers or translation clearance. |
| Human medical/language semantic review |27candidate catalogue; final integration date/environment not available|0 completed approval sessions evidenced|0|0|Uncounted|Uncounted|DE/FR/EN/IT wording remains pending; do not invent reviewers or clinical sign-off. |

[Controlled boundary report](../qa/TASK08_ALIGNMENT.md), [source-supported education limitations](../qa/TASK09D_EDUCATION_GAPS.md), [privacy tests](../../tests/knowledge/test_privacy.py), [controlled tests](../../tests/conversation/controlled.test.mjs). The approved public marketing banner is the only exact-path/checksum image exception; source/booklet images remain blocked. Synthetic canary, staged-secret and no-network tests are engineering evidence, not proof that every external data flow is safe.

## 6. Document recognition and temporary timeline

| Record | Revision / date / environment | Executed | P | F | B | NR | Limitation |
|---|---|---:|---:|---:|---:|---:|---|
| Timeline review/handoff |`33809f8…`;5Dec2026; CI Node22|14 tests|14|0|0|0|Included in23above; confirmation/correction/rejection, provenance, partial dates, reset, duplicates and stale revision controls. No real-image extraction accuracy score. |
| Expanded image inventory |Preparation `d0d5c4593cc2f14b55c6e1fa3f799e3df4b9c1ed`;5Dec2026; private Cloud files/Python|28 file checks|28|0|0|0|Size/JPEG/dimensions/SHA256 verified; no byte-identical duplicates. This does not rule out duplicate vaccine events. |
| Independent extraction record structures |Same preparation/date; direct authorised source inspection + local structural checks|40 records|40 structural checks|0|Second-reader review pending, uncounted|—|No Claude extraction output used as ground truth. Proposed row regions are not independently visually accepted; records remain unconfirmed. |
| Reserved-case integrated OCR acceptance |Final integrated SHA/environment not supplied|0|0|0|Allocation/exposure acknowledgement pending|Cases/count not accepted into final run|B10/B11/R1/R2 proposed holdout,9images uninspected by Codex. Global unseen status not proven until other agents declare exposure. |

[Expanded dataset report](../qa/EXPANDED_BOOKLET_DATASET.md), [timeline integration contract](../BOOKLET_TIMELINE_INTEGRATION.md). Only explicitly confirmed/corrected evidence may feed a permitted assessment. No images, subject details, transcripts or expected source entries are reproduced in this showcase.

## 7. Browser, device, performance and human usability

| Evidence type | Revision / date / environment | Executed | P | F | B | NR | What it establishes |
|---|---|---:|---:|---:|---:|---:|---|
| Automated real-browser controls |Historical exact Chromium receipts in section4|7Task08 checks|4|3|0|0 in that set|Actual browser automation, not human testing; mocks replace provider/OCR. Repeated here for classification, not new executions. |
| Owner-reported iPad emulation |Frontend `7c823542ab76b1d58b89c50977684751b933e25e`; Claude017,5Dec2026; Playwright emulation|Count not supplied|—|—|—|—|Owner reported landscape inspection; no independent device receipt or actual-iPad result. |
| Performance instrumentation |`b8b2e119505dd7d018c46b10b8365efb632efaf1`, carried into33809f8;5Dec2026; injected monotonic clock/Node|9 tests|9|0|0|0|Included in23above; overlap-aware timing, partial/final readiness, stale-render prevention, cancellation and30/60s boundaries. Not elapsed OCR performance. |
| Actual iPad/Safari benchmark |Integrated revision not supplied; date not run; device model/OS/browser version unrecorded|0 runs|0|0|Device/integration prerequisites pending|12 prepared run records|Single/multi development cases, all timing/accuracy fields null. No30s target or60s application guarantee verified. |
| Actual human usability sessions |Revision/date/environment not recorded|0 documented sessions|0 recorded passes|0 recorded failures|—|Plan count unknown|No documented participants, task-completion measurements, observations or feedback. This means no evidence supplied, not proof no informal discussion occurred. |

Sources: [performance measurement contract and NOT RUN ledger description](../qa/BOOKLET_PERFORMANCE.md), [Claude017 emulation report](https://github.com/Lycan1529/VaxBridge/issues/7#issuecomment-7437998595). Target device is iPad, probably Safari; desktop Chromium, jsdom and emulation cannot substitute for actual device execution. Compile/build time is not scan-to-timeline time. No screenshots of booklets or patient screens are included. Genuine source reports and Actions logs are linked instead of fabricating result screenshots.

## 8. Fenrir independent acceptance — separate authority

| Existing independent record | Revision / date / method | Executed full runtime cases | P | F | B | NR | Meaning |
|---|---|---:|---:|---:|---:|---:|---|
| Original RT01–RT13 baseline |Original supplied Task02 runtime audit; no newly accepted candidate; execution date/environment not specified|0|0|0|2|11|Immutable baseline; engineering preflight success does not change it. |
| CV01–CV16 conversational baseline |Proposal `6cca95d1df817f812d8a529f411f2e0d6e7f6f35`; inspected implementation `fadb0c144b475c039d9f2d14525f9ac0e7e476dd`; Task05 static audit, execution date not recorded|0|0|0|0|16|Nine T01–T09 static findings are not16executed runtime cases. |
| Original QA plan + supplements |49Fenrir IDs +6supplementary IDs; framework source revisions in traceability; runtime/environment not executed|0 complete acceptance cases|0|0|0 recorded|55|37partial test mappings and18missing mappings do not establish full acceptance. |
| Final integrated Fenrir acceptance |Corrected candidate/date/environment not yet evidenced|0|0|0|Not enumerated|Not enumerated|No final acceptance receipt or GO decision supplied. Personalised NO-GO remains. |

Sources: [runtime audit reconciliation](../qa/RUNTIME_AUDIT_RECONCILIATION.md), [Task05 independent audit](../qa/TASK05_TRUST_AND_CONVERSATIONAL_SAFETY.md), [original QA framework](../qa/README.md), [traceability](../qa/traceability.json), [demo readiness gates](../qa/DEMO_READINESS_CHECKLIST.md). The separate a89e564 candidate ledger in section4 is Codex execution, not a rewritten Fenrir baseline or final acceptance.

The original audit's blanket-Q&A-off recommendation was superseded by the team lead's controlled-Q&A decision; its findings and unexecuted ledger are preserved. Retaining Q&A did not establish its safety. Qualified clinical approval is required for future real-world use; source-supported fictional demo verification remains a distinct status, not a blanket clinical-sign-off prerequisite.

## 9. Handoff and remaining evidence

Coordination request [CODEX051 in Issue7](https://github.com/Lycan1529/VaxBridge/issues/7) asks Fenrir for any newer actual acceptance receipt. This consolidation does not invent a response or commission another audit. Before presenting stronger claims, attach existing verified records for:

1. One corrected integrated immutable commit, executable and private evidence-bundle identities, plus reproducible launch instructions.
2. Individually cleared content/language/channel permissions for retained conversational claims.
3. Independent source/crop review and holdout exposure/allocation acknowledgement.
4. Actual iPad/Safari timing and accuracy on the final candidate; report failures and manual fallback as observed.
5. Actual human usability records, if sessions occurred, with consented/redacted participant descriptions and exact tested revision.
6. Fenrir's final case-level results and acceptance decision.

No restricted originals, booklet images, patient information, credentials or raw provider logs belong in this document. This is a documentation-only evidence showcase; no application change, merge or deployment is authorised or performed.


## Final screenshot and integration checkpoint — 5 December 2026

Observed frontend revision: `32233c40a3a909e9c033e464db998c86b7194360`. This is not an accepted integrated release candidate.

| Check | Environment / date | Executed | Passed | Failed | Blocked / not run | Limitation / evidence |
|---|---|---:|---:|---:|---|---|
| Existing exact-snapshot integration probes | Codex Cloud, Node; 5 December 2026 | 14 diagnostics | 2 | 12 | No browser or provider execution | [Immutable-file hashes and synthetic/static receipt](../qa/executions/final-integration-32233c4.json). INT08-04 is a historical standalone-portal check, excluded by final scope: remaining applicable diagnostics are 2 pass / 11 fail. Static pattern checks are diagnostics, not complete runtime acceptance. |
| Frontend CI | GitHub Ubuntu runner; 5 December 2026 | 136 frontend tests; 1039 native mechanical checks; 647 guardrails | All listed checks; build succeeded | 0 failed job steps | Independent acceptance not run | [Actions run47562152407](https://github.com/Lycan1529/VaxBridge/actions/runs/47562152407), frontend job145805650453. Does not establish adapter integration. Logs include invalid HTML nesting/hydration warnings; frontend owner correction pending. |
| Python CI | Same revision/run/environment/date | 0 Python tests | 0 | 0 test failures | All Python tests not run | Contracts job145805650804 failed during setup-python pip cache discovery: no requirements.txt/pyproject.toml. Existing Codex workflow supplies explicit dependency paths; integrated adoption remains pending. |
| Screenshot content/provenance inspection | Codex visual inspection of committed owner captures; 5 December 2026 | 8 images | 5 suitable for limited UI showcase | 3 withheld | Safe-state recapture pending | [Provenance and limitations](../screenshots/README.md). Not engineering-test, clinical, usability or iPad acceptance passes. |

The two passing probe controls are disabled-handler rejection and foreign-origin rejection. Existing defects remain: validated demo boundary, independent service date, sheet citations/decision projection, cancellation/stale response, reviewed education binding, untrusted context/model prose, sensitive error logging and malformed Origin handling. No duplicate defects were opened. The three withheld screenshots reproduce existing decision-output concerns; their public showcase inclusion awaits Claude's correction. Hero banner and four team credits remain preserved.

Fenrir is asked through Issue7 to accept only a corrected immutable integrated revision, not this asset commit or a passing frontend CI job. Exact integrated launch instructions and evidence-bundle identity must accompany that handoff. Actual iPad/Safari, human usability, content clearance and personalised-output acceptance remain unchanged and unverified.

Codex screenshot/privacy change verification on the existing clinical-rules branch: Python 3 in Cloud, 5 December 2026, `pytest -o addopts='' -q`: **350 passed, 0 failed**. Five new parametrised privacy cases were first observed failing for absent exact-asset permissions, then passed with exact path/hash exceptions; staged tampering, working-copy tampering and unlisted PNG rejection remain covered. Privacy guard, existing QA-framework validator, whitespace, 59 relative links, hero and all four credit-preservation checks passed. This verifies the documentation/asset boundary only, not a corrected integrated application.


### Incoming merged revision checkpoint

During verification, main and frontend advanced to `6d73549a5814e87672632b8fa1f1b87fb4dd383f` (merge performed by another actor, not Codex). The frontend/engine trees are unchanged from `32233c4`; the existing exact-revision harness independently checked its files and executed again: **2 PASS / 12 FAIL**, or **2 PASS / 11 FAIL applicable diagnostics** after excluding INT08-04. [Receipt with executable hashes](../qa/executions/final-integration-6d73549.json). This is a candidate requiring correction, not an accepted release.

GitHub reports successful [run47562515781](https://github.com/Lycan1529/VaxBridge/actions/runs/47562515781) for that merged revision; its workflow includes the existing explicit Python cache dependency fix. This resolves the previously observed setup failure, not the integration safety failures. All eight screenshots now exist on main, but Codex's showcase branch continues to withhold personal-output captures05/06/08 pending safe-state recapture. Do not replace Codex's exact five-file ignore rules with a directory wildcard.

The documentation/assets commit `7c3b002bd23cc0087d34a331558ac89ca12e9769` also has successful [run47562933391](https://github.com/Lycan1529/VaxBridge/actions/runs/47562933391). These are separate branches/revisions. No claim that the README changes are already on main or that the branches have been merged by Codex.

For local reproduction of the observed candidate, check out the full `6d73549...` SHA in an isolated checkout, use Node22, run `npm ci`, `npm test` and `npm run build` inside `frontend`, then `npm run preview -- --host 127.0.0.1`. This is local inspection only: leave external provider flags and keys unset, use only synthetic inputs, and do not present personalised outputs. It is not an approved iPad/network/public demonstration launch. Claude must supply corrected adapter/service-date/release/Q&A wiring and the installed private bundle identity/configuration before Fenrir's final launch and acceptance. No new launch permissions are implied.
