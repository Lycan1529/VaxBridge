# Independent QA execution instructions and receipts

## Choose and record the exact candidate

Freeze repository commit, native/frontend commit, ruleset version and source-hash snapshot independently. Run read-only; no merge/deploy/activation. Use approved synthetic or permitted fictional fixtures only. Do not paste restricted passages/images into GitHub/CI/chat. If a source-dependent expected result lacks source-owner and independent-review signatures, record BLOCKED / PENDING SOURCE VERIFICATION rather than PASS.

For each full acceptance run use Fenrir's evidence row: case ID, exact build SHA, ruleset/source snapshot, locale, independent expected state and locator/effective date, actual state, PASS/FAIL/BLOCKED/NOT RUN, human versus processing elapsed times, issue ID and reviewer. Store restricted receipts outside Git; publish redacted aggregates only. Never compute the clinical oracle from production rules. T01 timing case and T01 evidence source are different namespaces.

## Engineering integrity commands

From repository root with existing dependencies installed:

```
.venv/bin/python -m scripts.validate_qa_framework
node tests/qa/adapter-adversarial.mjs
.venv/bin/python -m pytest -o addopts='' -q
.venv/bin/python -m scripts.validate_contracts
.venv/bin/python -m scripts.check_privacy
npm test --prefix frontend
npm run build --prefix frontend
```

`validate_qa_framework` checks unchanged original fingerprints, original IDs/priorities, internal references, real mapped test symbols, explicit coverage gaps and NOT RUN baseline. Regenerate TRACEABILITY.md with `--write-report` after deliberate mapping edits. This is a documentation integrity check, not a clinical gate.

## Native and browser acceptance

Prepare a separate read-only checkout at the exact owner commit. Do not copy its restricted source-derived files into this branch. Use existing dependencies only:

```
GSK_JS_ENGINE_ROOT=/absolute/owner/engine node tests/alignment/runtime-acceptance.cjs
GSK_REACT_ROOT=/absolute/owner/frontend node tests/alignment/react-adapter-e2e.cjs
```

The runtime runner uses the existing Python contract authority (`GSK_VALIDATION_PYTHON` may select the installed interpreter). Browser harness requires owner's Vite dependencies plus existing Playwright/Chromium; `CHROMIUM_PATH` can select Chromium. Both strict commands exit nonzero for unresolved or blocked requirements. Do not add `continue-on-error` and call the safety gate green. Native corrected response schemas or changed instrumentation seams require coordinated updates and independent review.

Current CI validates the QA framework and adversarial adapter properties alongside existing suites. It does not run the actual-browser E2E or source-dependent acceptance cases; those remain an independent release/demo gate. Existing native CI pin is deliberately unchanged. Do not infer UI safety from a green Python/adapter job.

## Engineering receipt for this integration

- QA-X02/QA-X03 adversarial property assertions executed against the existing Codex adapter: PASS. This means caller flags cannot activate outputs and unsupported birthday/history/confirmation mappings remain quarantined, not that a completed browser confirmation journey passed.
- QA framework guard tests: 8 passed; 49 original cases + 6 supplementary cases accounted for. Coverage: 37 partial, 18 missing. Baseline complete-case executions: 55 NOT RUN. Qualified clinical approvals: 0.
- Prior Task04 native acceptance: 11 unresolved; prior real Chromium receipt: 2 direct native calls, 0 adapter calls, actionable result. These observations remain valid for the unchanged engine/integration, but are not fresh acceptance of a new corrected build.
- Fresh local engineering execution: 326 Python tests passed; 12 schemas and privacy guard passed. Read-only owner snapshot 8022bf6: native 512 mechanical checks and React 54 tests passed. Foundation frontend 2 tests/build passed. CI and exact final integration SHA are recorded in PR #4 after push. All source-dependent expected decisions and manual accessibility/visual/timing/browser-privacy checks remain blocked or NOT RUN.

## Smoke and demo decision

Run C01 → C02 → J02 → J04 → F01 → F03 → B04 → L01 → P02; add S03/P03 for any reset/async/OCR/model changes. An unavailable signed fixture makes the case BLOCKED, not skipped-as-pass. Use Fenrir's unchanged [demo checklist](DEMO_READINESS_CHECKLIST.md). Current open P0/native bypass and unproven isolation mean NO-GO for decision outputs; only a clearly limited UI/manual-review demonstration is supportable until independent closure.

## Claude / team-lead dependency handoff

Coordinate frontend adapter seam, exact birth date and explicit pharmacist confirmation mapping, correction sidecar, stale-result cancellation, browser observability and accessible status rendering. Request exact corrected commit plus safe launch instructions, not a branch-name-only claim. Native and React tests can be reused only within their proven scope; independently signed expectations remain required. Confirm rights for runtime derived data and approved visual fixtures before publishing or processing them outside the authorized local workflow.

## RT01–RT13 corrected-build preparation

The subsequent [runtime audit](TASK02_RUNTIME_SAFETY_AUDIT.md) and [crosswalk](RUNTIME_AUDIT_RECONCILIATION.md) are authoritative for its separate baseline: **0 PASS, 0 FAIL, 2 BLOCKED, 11 NOT RUN** (RT09/RT13 blocked). No RT case was executed during reconciliation. The preparation tool does not change that ledger:

```
.venv/bin/python -m scripts.prepare_runtime_review --check-map
.venv/bin/python -m scripts.prepare_runtime_review --runtime-root /absolute/corrected-checkout --expected-revision FULL_40_CHARACTER_SHA --corrected-target --pack-root /absolute/authorized-pack --source-manifest /absolute/local-source-manifest.json --output data/processed/runtime-review/preflight.json
```

Local source manifest shape: an object with exactly D01–D05 and T01, each containing `path` relative to the authorized pack and `sha256` of the original file. Files must remain contained inside that pack; symlink escapes and mismatches block readiness. Do not commit the manifest or source-derived receipt. Runtime checkout must have exact clean Git identity; mandatory frontend/native/adapter/data/lock/config files must match Git HEAD bytes. Missing adapter blocks identity preflight. A `--corrected-target` declaration does not approve code or clinical rules.

Identity preflight is not verification of a running bundle, all decision routes, publisher authenticity, source applicability, data permissions or qualified approval. Record browser/runtime versions, clock, locale, config, rule version, fixture and running-bundle-to-build binding separately before actual execution. Run RT10 first; missing route instrumentation cannot pass. The existing Counter-only harness is partial and must be coordinated with Claude for route-complete coverage. Keep RT09 and RT13 blocked until their stated prerequisites exist.

## Subsequent exact corrected-candidate execution

See [a89e564 execution receipt](executions/a89e564.md) and [sanitized machine-readable receipt](executions/a89e564.json) for independent execution at `a89e564fad7a5e3f88aca13e9ad8f5ffcb8964d2`. Candidate ledger is **1 PASS, 4 FAIL, 8 BLOCKED, 0 NOT RUN**; original baseline remains immutable. RT10 passes observed containment routes only; RT04/05/08/11 fail and other cases retain explicit coverage/contract/oracle blockers. No clinical approvals or real-scan accuracy claims.
