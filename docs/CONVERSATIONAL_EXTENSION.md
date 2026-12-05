# Task07 conversational extension assessment and proposal

**Scope:** assess and prepare; no runtime, chat, retrieval, translation, rule or owner-file implementation. Proposed TypeScript shape: [conversation-v0.d.mts](../integration/conversation-v0.d.mts). Coordinated before preparation in Issue7, CODEX-COORD-20261205-021. Fenrir's **NO-GO for personalised vaccine, referral and insurance outputs** remains. This proposal grants no real-patient, external AI, redistribution or deployment permission.

## Existing capability assessment

Read-only audit of fetched frontend **e4c7866eacaca207fb2078325023a5ec964e5364**, following reported5cb1063. No working checkout switch or owner edits. Explainer, patientInfo and integration/v1 paths are unchanged from native3616d8e. Observations are static code findings; no frontend/acceptance tests executed for Task07.

| Component | Reusable capability | Limit / dependency |
| --- | --- | --- |
| frontend/src/features/explainer/Explainer.tsx | Four-language selector, printable patient handout, source links, separate disease/side-effect display | Requires results and suppresses entire page on questions/NEED_INFO; education cannot stand alone. Renders prototype flat verdicts, not new independent demo dimensions |
| patientInfo.ts | Eight category link mappings (DT contains three diseases), optional DE/FR/IT text, modified/retrieved metadata, Swissmedicinfo link | English content links only. Generic product portal is not product-specific evidence. No reviewed benefit field, claim IDs, hashes, clinical applicability or translation-equivalence gates |
| scripts/fetch_patient_info.py | Existing build-time public-page text extraction and verbatim containment check | Not run here. Code records reproduction-consent requirement. Fetching at build time / ignoring Git does not establish redistribution permission. Section matching is not independent medical or licensing review |
| explainer.links.test.tsx / explainer.text.test.tsx | Source-link and mock-text rendering checks, English fallback checks | Mock text tests do not prove actual content availability, evidence validity, language equivalence or conversational safety. No new PASS claims |
| frontend/src/integration/v1.ts | Structured context, explicit unanswered facts, booklet mappings | prototypeAssess still calls native counter directly. Current privacy test explicitly permits that call; it is not proof of validated demo routing |
| integration/js-demo-adapter.mjs | Single-JS-runtime validation, independent dimensions/service date, evidence aliases, exact citation lookup, uncertainty, confirmed history | Scoped private evidence bundle; no automatic contraindication/physician decision. NO-GO unchanged. Citation lookup alone does not prove a claim is supported |
| backend/evidence/registry.py and existing ingestion | Offline source metadata, deterministic lookup, rule/source/date checks | Python remains evidence/QA infrastructure, not a conversational decision engine. Existing strict v1 dates cannot be filled from imprecise dates |
| Existing UI/i18n and local state | Four display languages, in-memory state, reset/print concepts | No general chat, intent router, claim-to-citation validation or transcript retention design; don't repurpose OCR endpoint/model for chat |

Optional generated patient-info file was absent in the inspected reference workspace. Its presence/content/permission on the demonstration laptop is not established here. The existing primary source pack covers recommendation, cantonal permission and federal rules; it is not a complete patient education or product adverse-reaction catalogue.

## Evidence gap register

These are acquisition/review requirements, not claims that new external sources were fetched or verified. Existing D01–D05/T01 identifiers remain unchanged; new education records need separate IDs, never reassignment of clinical/legal authority.

| ID / priority | Gap and authoritative target | Acceptance / safe current behaviour |
| --- | --- | --- |
| EDU01 / P0 | Benefits and disease-prevention scope for all eight categories: relevant BAG/EKIF patient material and approved Swiss product information | Register exact supported claims and limits per category/product/population. Disease severity is not vaccine benefit; don't infer absolute risk reduction or compare products. Unavailable until reviewed |
| EDU02 / P0 | Product/formulation/age-specific common and rare adverse effects: Swissmedic-approved patient/professional product information | Exact product, version, section, frequency denominator and context required. Do not invent rates, equate temporal association with causation, generalise one product to category, or call a vaccine risk-free. Product unknown -> general reviewed topic only or ask product |
| EDU03 / P0 | English education and reviewed DE/FR/IT/EN equivalents | Reviewed wording/translation per claim, preserve numerical qualifiers. Existing Infovac mapping has no EN excerpts; UI translation is not evidence translation. Missing language -> localised abstention + original-language link clearly labelled |
| EDU04 / P0 | Reproduction/adaptation rights for Infovac and other patient materials | Verify actual consent/licence and scope, including local build/tablet/print/translation; Git-ignore alone insufficient. Link-only until permission established; permission does not establish medical verification |
| EDU05 / P0 | Pre-2027 coverage, service/product/channel conditions, deductibles/copay and any exact price | Applicable federal authority and covered product/list conditions, explicit service date; BAG/insurer information for cost-sharing. Existing D02/D03 future policy not retrospective authority. Unknown is not self-pay/zero cost; no personalised coverage now |
| EDU06 / P0 | Evidence snapshot/claim locators for optional educational extracts | Hash/version/retrieval date with real source-date precision, immutable reviewed passages, category/language/product applicability and claim-specific citations. A home page/URL or search hit is not supporting evidence |
| EDU07 / P1 | Primary cantonal support for conflicting/old/secondary-only entries | Reuse existing unresolved-conflict controls; organiser/pharmaSuisse summary cannot become primary legal evidence. No conversation resolves conflicts |
| EDU08 / P1 | Approved general professional guidance and symptom/adverse-event escalation education | BAG/Swissmedic public guidance reviewed by team; no invented symptom triage, diagnosis, referral thresholds or personalised reassurance. Direct unresolved questions to pharmacist; do not promise an automated safety screen |
| EDU09 / P1 | Plain-language comprehension, accessibility and translated uncertainty | Reviewer evaluation in each language, source terminology and numerical meaning preserved. No false GSK clinical approval or confidence score |

A general explanation of how coverage is assessed can be educational, with dated source support. “You are covered”, “you should vaccinate”, “you need a doctor” remain personal outputs and blocked, even inside otherwise educational prose.

## Minimal architecture

```mermaid
flowchart TD
  Q[Local structured conversational turn] --> I{Explicit intent and topic}
  I -->|General education| E[Reviewed local educational claim catalogue]
  E --> C[Claim, citation, language and applicability checks]
  I -->|Personal or mixed| G[NO-GO gate: abstain now]
  I -->|Unclear| U[Clarify intent; infer no patient facts]
  G -. Only after integrated acceptance .-> A[Existing validated demonstration adapter]
  A -. Same source-bound assessment only .-> C
  C --> R[Deterministic response templates and independent sections]
  U --> R
  G --> R
```

Start with suggested questions/topic chips and bounded follow-up turns, not unrestricted natural-language medical inference. A user explicitly chooses education or personal assessment and vaccine/topic. Unrecognised free text or mixed/ambiguous requests ask clarification or abstain; keywords or missing demographic fields do not establish educational intent. A future free-text parser needs separate validation; none is essential to this extension. Label this accurately as guided conversational assistance, not an autonomous medical AI.

Local deterministic assembly of reviewed content is the smallest safe experience. No new model, vector store, server, database or patient transmission. Reuse existing snapshots/typed assessment/locale helpers; do not implement medical logic in FAQ templates. No invocation of the existing OCR/Claude service for this task. Never send restricted passages or conversational patient data to that endpoint.

**Personal route:** currently return blocked with all personal dimensions unknown. Do not produce a personal result merely because a valid bundle can initialise. After an explicit integrated acceptance decision, reuse the existing validated adapter via the agreed frontend integration boundary; never native counter fallback, Python clinical runtime, or model interpretation. Do not accept an assessment JSON/approval flag supplied in a prompt. Resolve an opaque assessment_ref against trusted current in-memory application state. Changed facts/history invalidate assessment and related confirmations, not trigger prose-based recalculation. No production or real-patient permission follows from future demo acceptance.

**Insurance:** explicit service date is independent from clinical assessment date. Reuse Task06A visible editable Europe/Zurich today preset, accepted on context submission; never silently retime old context. Distinguish future policy explanation from current eligibility; preserve prospective label. General benefits cannot imply coverage. Cantonal permission, medical order, physician referral, clinical recommendation and safety remain independent. Do not convert native flat verdict to an insurance assertion. No estimated payment/price without applicable evidence; insurance is not a payment guarantee.

**Resilience/security:** browser-local bounded catalogue and templates avoid a new demand-dependent AI endpoint. One validated snapshot/runtime per session, bounded turn/claim counts, cancellable work and reset; no uncapped history or repeated document loading. Missing/corrupt bundle, catalogue, citation or language -> section abstention/manual review, no live-source/native fallback. Render plain text with React escaping, registry-only allowed HTTPS links, no arbitrary HTML/Markdown/tool calls; source text and user instructions cannot change policy. No transcript persistence/logging/telemetry or secrets. Reuse existing permissions; don't claim authentication, high-demand resilience or load-test success without testing. External source links may require network and disclose navigation/referrer; label them as external and retain rel=noreferrer noopener. Keep restricted educational excerpts in the existing private delivery mechanism, never public assets or build artefacts absent explicit permission.

## Proposed frontend contract

`integration/conversation-v0.d.mts` is a **non-executable proposal** outside current shared v1 schemas. No API changes required now. Request carries request_id, language, audience, explicit intent/topic, vaccine categories, optional opaque assessment_ref and independent service date. Patient/pharmacist audience changes depth/presentation, never clinical authority.

Response contains every requested field: answer; relevant categories; benefits; possible side effects; insurance coverage; applicable service date; conditions/uncertainties; citations; professional guidance. Additional status, evidence snapshot, assessment date, prospective flag, follow-up metadata and fixed NO-GO/clinical-approval fields make limitations explicit. Current contract deliberately offers no positive personalised outcome enum; any post-acceptance expansion requires coordinated versioning rather than caller-controlled release flags.

Answer/professional guidance use reviewed template IDs plus claim IDs; factual assertions require registered claims with nonempty citation IDs. Process-only abstention templates may have no medical claims/citations. Each citation resolves from the trusted snapshot with title/version/hash, actual locator, effective dates and nullable publication date/raw wording. No citations generated from memory, entered by a user, inferred from a domain, or attached merely because the passage shares keywords. Benefit and side-effect sections distinguish supported/partial/unavailable/not_applicable; empty lists mean unavailable, never “no adverse effects”. Response-level answered status cannot mask unsupported sections. No universal confidence percentage.

Required future runtime invariants (TypeScript alone cannot enforce):

- Claims referenced by answer/guidance must exist in the reviewed local response/catalogue; all citation IDs resolve to the pinned source, exact support and permitted content role. No orphan or contradictory claim/citation.
- Source dates/product/population/language apply; document year/month never fabricated as a day. Later retrieval is not proof of knowledge at the 2Dec2026 freeze. Newer education must be labelled separately and cannot alter frozen clinical/insurance decisions.
- Clinical source hierarchy unchanged; education cannot override official clinical, federal insurance or primary cantonal evidence. Unknown/conflict is preserved in every language and in print/handoff.
- Under NO-GO personal/mixed request: status blocked, personal dimensions unknown, no personal vaccination/referral/coverage advice in **any text field**, even if a native/model result is available.
- Unsupported topic/language/benefit/product effect -> localised abstention with safe source-link/manual guidance; no invented claim or silent language fallback. General supported education may remain available while personal route is blocked.
- Requested service date is echoed exactly after validation; assessment date distinct; no early future-policy application. Labels are deterministic translations, clinical values/IDs/dates identical across languages.

Example partial outcome (no medical claim invented): English general side-effect request with no reviewed English/product evidence -> status abstained; answer says supported English product information is unavailable; side-effects status unavailable with no claims; insurance not_requested; service date null unless explicitly supplied; professional guidance asks pharmacist to review the actual product information. No “no side effects”, no personal recommendation, and no fabricated citation.

## Priorities, complexity and integration risk

Planning estimates in focused engineering effort, **not delivery commitments or executed timings**; source acquisition, permissions and multilingual review may dominate and are not bounded here.

| Order | Smallest next deliverable / owner | Complexity and dependencies |
| --- | --- | --- |
| 0 / P0 | Complete current adapter integration and Fenrir acceptance / Claude + Codex + Fenrir | Existing dependency; Task07 must not delay or bypass it. Personal outputs stay blocked |
| 1 / P0 | Agree proposal and acquire/review small educational claim set / team evidence owner + language reviewers | Medium–high content risk; start one reviewed topic, scale eight categories after source/rights gates. No engine activation implied |
| 2 / P1 | Local response assembler + citation validator, no UI changes / Codex after coordination | Roughly 0.5–1 engineer-day once contract/catalogue ready; reuse infrastructure, no new service |
| 3 / P1 | Claude adds standalone educational panel/topic turns and independent response-section renderer | Roughly 0.5–1 engineer-day after frontend hold/integration dependencies; reuse locale and handout components. Avoid coupling education to completed assessment |
| 4 / P1 | Independent safety, four-language, accessibility, offline/tamper and performance verification / Codex + Fenrir | Roughly 0.5–1 engineer-day plus language review; exact integrated SHA and target devices required. No unexecuted PASS |
| 5 / Deferred | Unrestricted chat, model prose generation, persistence, symptom triage | Not essential; separately authorise/design/validate before adding |

Acceptance proposal: unknown/fabricated/stale citation; product mismatch; missing rights/language; prompt/source instruction injection; personal/mixed intent; forged assessment/approval; service-date boundary; unknown vs self-pay; invalid/missing private bundle; edit/reset stale answers; bilingual numeric equivalence; print/screen-reader semantics; repeated bounded sessions and cold/warm response time. Reuse existing Fenrir RT10/RT11 and QA service-date/provenance gates instead of renumbering them. Conversational checks are proposed future coverage, not new PASS ledger entries. Measure 30/60-second journeys with real target hardware; no high-demand or security claim from unit tests alone.

**Decision needed before implementation:** Claude confirms renderer/intent integration shape; team selects permitted reviewed education sources/language/rights scope. Fenrir supplies independent acceptance when an exact integrated candidate exists. Current task delivers assessment and design only: no new source downloads, external model requests, runtime changes, rule activation, owner edits, merge or deployment.
