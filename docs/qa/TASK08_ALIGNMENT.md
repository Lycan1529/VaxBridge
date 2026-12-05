# Task08 joint integration alignment

Status: **NO-GO; joint correction agreement and corrected candidate pending.** Issue7 CODEX024/025 asks Claude to confirm the baseline, contracts and single correction owner. No response/agreement received at this checkpoint. Findings are a shared working register, not two agents' independent implementations and not a claim of completed joint acceptance. No owner hold lifted, contract changed, owner fix, merge, rebase, PR or deployment.

The supplied Task08 attachment ends mid-deliverable at `5. Implement`; the complete preceding requirements were followed without inferring missing permissions.

## Exact baseline and feature state

| Area | Immutable revision / state |
| --- | --- |
| Codex/backend/evidence | a2258ca248cedac341a5f00de500f39e36c68ad6 before this harness/report change; Python offline ingestion/evidence/QA, not a second runtime or missing HTTP server |
| Demonstration adapter | implementation66dccd7d8611455fd54300cb455684146387b43e; existing private hash-checked bundle and sync assess after async creation |
| Frontend/server/native | fetched1e7b4e47afeba58c473b4cc1347ec179440226fa; read-only archive snapshot used for tests, including fadb0c1 patient window/Q&A |
| Native bundle identity | Engine14046f3046493996ffadd439130799d6ff11b8ad30f471f1d48cdfbd4404391d; engine/rules/cantons/products all byte-identical to private bundle components |
| Private package | Prior user-supplied Mac output verifies archive/internal hashes and runtime init. No new independent Mac/tablet execution or actual frontend loader verified |
| Eight clinical categories/two calculations | Scoped source-supported adapter cases implemented and rerun; not wired into current frontend. No qualified clinical approval inferred |
| Missing Chapter | Implemented extraction/manual review/linked history and partial in-memory provenance; sidecar/geometry/end-to-end validated trace contract remains partial |
| Patient window and model Q&A | Implemented on frontend branch, outside accepted local guided MVP scope; authority conflict requires team-lead reconciliation. No actual model call executed here |
| Guided educational conversation | Accepted architecture and MVP plan only; reviewed Member3 catalogue/permissions and runtime not implemented |

The unchanged shared v1 schemas remain strict; demo-v0 is a separate existing extension retaining nullable/raw source dates, four-language support and explicit independent insurance service date. Do not fabricate source dates or translate prototype flat verdicts into validated decisions to accommodate UI types.

## Consolidated defects and proposed correction order

Machine-readable [register](task08-integration-defects.json) contains every requested field: ID,component,expected,actual,evidence,severity,root cause,correction,owner,dependencies,status. **9P0,5P1,0P2**, all **open**. Assignment/agreement fields explicitly remain proposed. No correction marked fixed/verified merely because a test ran.

1. Claude owns UI/server corrections: INT08-01/02/03/05 routing, dates, citations and independent patient outputs; disable personal/native decision projection under NO-GO while integrating safe manual fallback. Reuse existing adapter/private package, not a replacement engine.
2. Claude owns INT08-07 stale Q&A generation/context guard; INT08-11 code-only logs on explanation **and** booklet endpoints; INT08-06 bounded request timeout/cancellation; INT08-12 invalid-origin handling.
3. Team lead resolves INT08-15 reported external-Q&A permission versus accepted Task07/07B no-new-model/API scope, and content rights. Claude owns INT08-09/10 response provenance/trusted context once that decision is explicit; safest interim is disabled/manual guided content, not a stronger prompt.
4. Claude owns INT08-04 standalone education and INT08-08 correct disease/benefit separation after Task06 and Member3 evidence/rights. Do not label an unavailable educational catalogue as functional.
5. Joint INT08-16 additive Missing Chapter metadata agreement; propose Claude UI mapping, Codex adapter/evidence trace support, one owner per agreed code change. Actual originals/corrections/reviewer/time/page/nullable geometry retained; never invent bounding boxes.

Codex owns independent harness/evidence verification and any adapter change **after** agreed contract. No shared-contract mutation is agreed or implemented at this checkpoint. Existing concrete proposals remain CODEX019 (service date/optional diagnostic follow-ups), CODEX020(private package), CODEX022/023(conversation). Claude must confirm expected naming, absence handling, loader/citation interface and ownership in Issue7, then supply full corrected SHA. A reported model approval is not permission for a model to invent personal clinical/referral/insurance conclusions or bypass NO-GO.

## Alignment by area

| Task08 area | Finding / evidence class |
| --- | --- |
| A Contracts | Native IDs map all8 via existing adapter. UI Settings has only clinical date; no demo factory/service-date/confirmation extension mapping. Undefined answers supported by adapter, null booleans invalid; frontend tri-state must serialise omission. Static and executed adapter checks |
| B Decisions | Current Counter/PatientSheet still consumes native prototype; source-supported underlying adapter works independently. Adaptive question extension remains proposal. TBE/DT dates pass separately; actual validated calculation trace UI not accepted |
| C Evidence | Patient sheet uses engine.citation, so new validated aliases unavailable. No current demo bundle loader path. Actual package absence/tamper verified earlier at package level only; frontend missing/corrupt-bundle path not accepted. No new restricted sources in this change; rights for existing source-derived runtime/Infovac redistribution remain separate review |
| D Booklet | Controlled synthetic OCR upload/confirmation/handoff/rejection/reset tested where recorded in receipt; actual OCR/model quality, full visual box accuracy, sidecar and correction-to-adapter trace not accepted. No fictional booklet images or external AI used |
| E Patient/pharmacist | Sheet derives costs/possible status from prototype verdict and relabels disease text as benefits. General education still requires complete assessment. Q&A implementation is real but not the accepted guided educational MVP or validated personal-output release |
| F Languages | Synthetic unchanged native verdict codes checked FR/EN/IT/DE in browser; existing adapter DE/FR/EN/IT parity rerun. This does not approve medical translations, citations, source text availability, personal insurance or all warning semantics |
| G Security/resilience | Mock API payload is logged; arbitrary client sheet/model boolean trusted; malformed origin escapes catch; no explicit client deadline/abort; deferred old-language answer reproduced. Valid foreign origin and disabled middleware reject. API credentials remain server-side by static inspection, not penetration-test certification. Rate60/10min is not a concurrency semaphore or actual load test |

## Fresh execution and limits

- Codex baseline regression: **344 Python tests**,12schemas, privacy check and unchanged RT-map validation pass. New integration probes are separate red diagnostics, not hidden in those green counts.
- Exact snapshot native suite: **1039/1039** mechanical checks pass.
- Exact snapshot React/component suite: **106/106**,11files pass; build passes (large-chunk warning). These are owner-authored tests independently executed, not clinical approval or full acceptance.
- Adapter synthetic checks pass; **8/8** private source-derived category cases including both calculation dates pass. Source bundle native identity matches current candidate. Earlier controls aren't silently rerun/claimed as Task08 acceptance.
- New integration probe: **14 checks,2PASS/12FAIL**. Eight static expected-control findings + four synthetic middleware failures; PASS controls are disabled API/valid foreign-origin rejection. Module is byte-verified against Git, with **only SDK import replaced by a local stub**, middleware bodies unchanged. No model/network request. Static lexical checks are diagnostics needing owner confirmation, not sufficient acceptance predicates for arbitrary future code.
- Actual headless Chromium diagnostics: **7 checks,4PASS/3FAIL** (the three failures: mandatory adapter, standalone education and stale locale response). Controlled OCR confirmation and rejection handoff checks passed; no source images used. See [browser receipt](executions/task08/browser.json). Synthetic sheet/question, mocked API, controlled OCR seam; no real patient data/model, no public preview. Failure findings are kept red. Four-language verdict-code equality is not language content review.
- No joint agreed integrated candidate exists yet; thus no complete accepted E2E, actual external API/offline overload test, target-iPad30/60second timing, clinical approval or security certification. Browser cold start was1307ms; the entire scripted diagnostic used27clicks/6input events across several scenarios. These are local automated observations, not target-iPad patient-interaction benchmarks. Exact archive run receipts distinguish each scope.
- Original Fenrir RT ledger remains **0PASS,0FAIL,2BLOCKED,11NOT RUN**. Separate INT08 diagnostics do not overwrite it.

## Reproduce

Prepare an isolated read-only source snapshot; never overwrite a teammate checkout:

```sh
mkdir -p /tmp/gsk-task08
# Run in the existing Codex repository with the fetched immutable object available:
git archive 1e7b4e47afeba58c473b4cc1347ec179440226fa | tar -x -C /tmp/gsk-task08
node tests/integration/joint-candidate.mjs "$PWD" /tmp/gsk-task08 1e7b4e47afeba58c473b4cc1347ec179440226fa
```

Expected current probe exit1: unresolved safety properties, not a green regression suite. Output only synthetic findings/file hashes. For owner component/browser tests, install the **snapshot's locked** dependencies in that isolated copy, not Codex/Claude working files:

```sh
(cd /tmp/gsk-task08/frontend && npm ci --cache /tmp/gsk-task08-npm-cache --ignore-scripts --no-audit --no-fund)
(cd /tmp/gsk-task08/frontend && npm test && npm run build)
node tests/integration/joint-browser.cjs "$PWD" /tmp/gsk-task08 1e7b4e47afeba58c473b4cc1347ec179440226fa
```

Browser harness requires existing Playwright and /usr/bin/chromium; binds loopback only, disables real Claude services, mocks API and OCR, blocks external HTTPS. It verifies observed source bytes before instrumentation. Expected current exit1; any incomplete run exits2/BLOCKED. It is deliberately not added as a passing CI gate. Future corrected revision requires reviewed seams and fresh exact-source hashes; no automatic replacement of baseline evidence with a new revision.

## Joint handoff remains open

Claude response, explicit source/model permission reconciliation, any owner-hold changes, agreed contracts and corrected frontend/server SHA are outstanding. Codex can validate those corrections without duplicating implementation. No claim that this application is aligned or safe for personal decision output. Team-lead acceptance decision remains required; don't merge/deploy to make the report look complete.
