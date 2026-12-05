# Task08 joint integration alignment

**Current superseding team-lead decision:** retain controlled Claude-powered Q&A. Earlier unconditional patient-Q&A shutdown instructions below are historical and must not be adopted as the default. Personalised vaccine/referral/insurance NO-GO remains; current implementation is not independently accepted.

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

## Release Safety Directive corrective checkpoint

Accepted original [Fenrir trust audit](TASK05_TRUST_AND_CONVERSATIONAL_SAFETY.md) is preserved unchanged. [T01–T09crosswalk](task05-trust-crosswalk.json) reuses existing defects; only INT08-17adds the uncovered T09accessibility acceptance gap. INT08-08is raised toP0 per accepted T05. Current register: **10P0,4P1,1P2**,all open pending actual integrated correction. Original Task08execution receipts above remain historical. CV01–CV16stay0PASS/0FAIL/16NOT RUN; RTbaseline unchanged. No component test closes a UI defect.

**Corrective code supplied:** integration/demo-release-policy.mjs (+types),not a new decision engine. `createDemoReleaseBoundary(validatedRuntime)` invokes only the existing validated adapter and constructs a whitelisted decision-disabled response; all six dimensions unknown,NEED_INFO,history/due dates/drafts/costs/referrals/together/raw prose removed. Caller approval flags cannot lift the restriction. Existing raw clinical engineering tests remain available separately; no personal results should reach any demonstration interface.

`disabledPatientQa()` must be mounted **before** every patient explain handler. Status reports enabled:false; question requests reject without reading body,creating a provider or logging content. It passes the authorised `/api/verify` booklet extraction route untouched; this is neither expanded permission nor independent extraction acceptance. Existing booklet provider error logging still requires Claude's code-only correction.

Required Claude edits are narrow: initialise the existing demo adapter/private loader once and wrap its assess seam; replace legacy prototype callers/citation lookups; pass explicit independent service date; suppress personal outcomes before sheet assembly and across print/QR/patient/take-home routes; clear old window/transcript/QR state and invalidate in-flight responses. **Reject old take-home URL decoding too**: frontend195b190takeHome.ts reconstructs legacy verdicts directly from URL payloads,so hiding the QR button alone cannot enforce NO-GO. Preserve design and a neutral local unavailable/manual-review interface; no fixed doctor-referral assertion. Local educational content remains unavailable until its individual evidence/wording/rights/language checks pass. Timeline74c39bealready supplies the owned review boundary; actual UI/assets/crops remain Claude's work.

Executed corrective component checks:4new TDD properties pass;8real validated-adapter fixture responses pass through the release filter with all personal outputs suppressed;14timeline tests and344Python regressions pass;typecheck/framework/RT-map/privacy checks pass. These are engineering checks,not conversational acceptance or proof guards are mounted. No live provider requests or restricted egress.

**Current application is not claimed corrected:** last observed frontend195b190a046729684c30fb68c50aa00ffb08b024; owner hold and corrected SHA response still pending in Issue7CODEX031/032. No frontend/server/engine files changed by Codex. Do not present this helper commit as an integrated application or give it to Fenrir as passed Task04. Task04verification stays priority over additional conversation cases.

After Claude supplies the corrected integrated SHA,freeze that one application revision and verify native/adapter/release-policy hashes plus unchanged private bundleSHA256 **e18f8f194517b9f75d85763cb60acf5745e6a3b1a519ecafd24dbad5b03c1266** (archivea139763beedf97f72bc486df0a398b597e7700b48875ed6abb6e470950ec814f). Do not modify the private package silently. Fenrir handoff must include exact integrated SHA,private installed bundle path/hash,actual launch command and flags,device/port/access scope,RT10/RT06reproduction and ledger. That integrated launch is **not yet verified or available**; no public preview,unauthorised merge or deployment is part of this work.

## Superseding decision — controlled Claude Q&A retained

The latest direct team-lead decision supersedes blanket Q&A shutdown. `disabledPatientQa()` remains only an optional operator shutdown control; do not mount it unconditionally. Existing personal-output projection remains necessary until independent acceptance. Claude owns existing conversational UI/server integration; Codex did not change owner files.

Corrective implementation in the same owned module: `createControlledPatientQa`,`CONTROLLED_QA_SCHEMA`. Claude's existing provider selects only reviewed eligible claim IDs. The response retains `ok/answerable/answer` for the existing interface; displayed answer is assembled from exact approved language variants and registry citations, never model-authored medical prose, eligibility, self-pay or referral. General-only scope and NO-GO remain explicit. Arbitrary model citations/answer fields are discarded. No new model/service/database.

Trusted server/operator configuration supplies the catalogue and a synchronous `authorise(binding+question)` callback for the actual authorised fictional session/question. Default callback denies egress; a caller's fiction/approval flag is insufficient. The callback must establish permitted question scope; code cannot prove arbitrary free text is fictional. The minimal provider payload is language,question,and up to8eligible reviewed claim IDs/texts; sheet,patient demographics/history,images,original passages and native outcomes are omitted. Existing provider retention/region/access verification still applies. No broadened booklet permissions.

Eligible claims require reviewed educational/nonpersonal role,explicit local-display/external-processing permission,reviewed locale,selected topic/vaccine/product scope,and source-role/claim bindings with hash/version/locator/full-passage metadata. General insurance uses dated D02/D03evidence and explicit service date; no personal coverage. Missing permission/evidence/product/language/date yields per-request uncertainty,not an unconditional feature switch or doctor-referral statement. Task09live catalogue remains empty; it cannot be populated from pending research or unapproved Infovac text.

Default10sdeadline(cap20s),provider AbortSignal,parent cancellation and context supersession drop stale results even if a provider ignores abort. One active request per session,max3concurrent(cap5),BUSY response instead of unbounded queue. Errors return sanitised codes only. Response binding includes session/context/revision/turn/locale/catalogue snapshot; frontend must still compare its current binding before display and invalidate on every context/date/locale/reset/end/close change. Server cancellation alone cannot clear an already-delivered old print/QR/transcript. Model endpoint retries must be bounded/disabled by Claude's existing SDK invocation.

Executed12controlled-Q&A TDDcomponent tests cover reviewed-ID assembly,invented prose/citations,payload minimisation,permission/review/locale/source roles,personal intent,timeouts,cancellation,concurrency and product/policy applicability. Synthetic provider only,no actual external call or clinical expected answers. These are not CVacceptance passes. Task04priority unchanged. Latest observed owner revision9e3455dfd73f876f3db8a11dc30a5e76d9f9d80e still uses old answerable/answer model schema; helper adoption and exact integrated candidate pending Claude.

Controlled Q&A responses carry independent channel_permissions: local display does not grant print/QR reproduction. Both exports default false and require all selected reviewed claims to permit that channel. Claude must preserve these flags in local turns and exclude non-permitted answers from print/QR/take-home,with explicit user export choice; metadata does not itself secure an unwired UI.

## Final integration phase checkpoint

Product scope frozen. Observed remote frontend head `c8476391ad3ba27a1e6f2a98a5dbd34c8c2525e2`; this is not a designated or accepted integrated candidate. Codex component head `b8b2e119505dd7d018c46b10b8365efb632efaf1`. Existing exact-snapshot `tests/integration/joint-candidate.mjs` executed read-only: exit1,12failed probes/2passed controls. Receipt: executions/final-integration-c847639.json. No new audit framework or live provider/browser run; Fenrir ledgers unchanged.

Snapshot identity checks passed before probes. Latest tree contains the timeline helper, but not js-demo-adapter, demo-release-policy or booklet-performance. Static probes flag existing INT08-01–08; those source patterns are integration diagnostics, not standalone runtime proofs. Synthetic middleware directly reproduces INT08-09 unsupported uncited model prose accepted, INT08-10 arbitrary client sheet forwarded, INT08-11 API error sentinel logged and INT08-12 malformed Origin rejection left unhandled. Disabled-handler404 and foreign-origin403 controls pass; that does not establish controlled Q&A or application acceptance. Existing defect IDs preserved, no duplicate register created.

Claude must prioritise existing owned-path corrections: adopt the validated demo boundary and per-dimension NO-GO projection across surfaces, independent insurance service date, controlled reviewed-ID Q&A with source/locale/channel gates, existing timeline review/handoff and performance hooks. Preserve conversational interface and safe abstention, not unconditional feature removal. Owner hold respected; no frontend/engine edits by Codex.

Team-lead/evidence-owner blocker:27education candidates remain frozen/disabled; no actual content/language/channel clearance records received. Smallest eligible pathway requires individual recorded review/rights, not a qualified real-world clinical approval claim. No fictional permissions may be stretched to unrelated providers. Fenrir/Claude holdout exposure/allocation acknowledgements and actual iPad/Safari timings/accuracy remain pending.

Next milestone: Claude supplies one exact integrated full commit, executable/evidence-bundle identities and reproducible launch configuration without credentials/source uploads. Codex reuses existing targeted harnesses; Fenrir independently accepts the application and records actual failures. Current30s target/60s fallback, personalised output and release safety remain unverified. No merge/deploy authorised.
