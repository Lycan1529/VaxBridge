# Conversational Education MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task when implementation is assigned. This task prepares a plan only.

**Goal:** Demonstrate a two-turn guided educational enquiry in the existing Patient Explainer using one small independently reviewed catalogue, without enabling personal decisions.

**Architecture:** Reuse Patient Explainer components, four-language UI, source metadata and the existing private evidence-loading infrastructure. Add one deterministic local educational response assembler and a small Claude-owned renderer adaptation. Personal requests remain blocked under NO-GO; future permitted personal assessment can only use the existing validated adapter. No model, database, API or clinical engine.

**Tech Stack:** Existing JavaScript modules, TypeScript response proposal, React/localisation, Node/Vitest and Python evidence validation.

**Spec:** [Accepted Task07 foundation](../../CONVERSATIONAL_EXTENSION.md), [proposed response types](../../../integration/conversation-v0.d.mts), team-lead Task07B request.

## Global constraints

- Submission deadline: Sunday **6 December 2026, 08:00 Europe/Zurich**. Plan prepared Saturday5Dec about10:20 Zürich (~21h40 remaining); staffing and evidence arrival are not established.
- **Do not interrupt Task06 frontend integration.** Claude must confirm a safe later slot and ownership permission. Codex does not edit engine/, frontend/ or docs/FRONTEND.md.
- **Do not implement medical content before Member3 supplies reviewed evidence and source permissions are established.** Existing79 findings are not automatically an authorised patient-education catalogue. No copying unapproved assumptions/claims, automatic translation or Infovac fetch as a workaround.
- Fenrir NO-GO for personalised vaccination, referral and insurance outputs remains. Task07B is plan-only; no release/activation implied.
- No new model, database, external API or competing engine. No external AI source/patient transmission, new persistence or new infrastructure.
- German, French, English and Italian UI and uncertainty paths preserved. A missing reviewed translation produces localised uncertainty, not invented medical text.
- Restricted catalogue/source material remains private and outside Git; source dates/locators/rights are genuine, unknowns never filled with invented values.

## Review focus

1. No personal assessment or completed Counter result: educational panel must still open and answer supported general questions.
2. Missing source/product/translation/permission: refuse only affected educational content and give manual-review guidance; no fabricated benefits/effects or negative coverage.
3. Personal or mixed enquiry: refuse personal conclusions in every displayed/printed field, regardless of prototype/bundle flags.
4. Changed language/topic/reset/history: no stale or cross-language medical claims; IDs and dates preserve meaning; reset removes local turns.
5. Late evidence or frontend delay: freeze the last tested scope; do not displace Task06, weaken gates or count an untested feature as delivered.

## Smallest demonstrable scope

**One category, three topic chips, one useful follow-up, source disclosure and safe abstention.** Select the first category for which Member3 can supply a complete permitted mini-pack; prefer TBE to align with the existing demonstration only if its evidence is ready. This is educational discussion, not a third vaccination calculation. Do not delay for all eight. Keep the eight-category navigation, with “reviewed information unavailable” for unsupported selections.

Member3 mini-pack target: one reviewed benefit statement, one product-scoped possible-side-effect statement and one general insurance-process statement, with exact supporting source/locator/version/hash, permitted display scope and reviewed DE/FR/EN/IT wording. Target **3 claim IDs / up to12 reviewed language variants**, not guaranteed completeness or mandated new medical claims. Do not add numerical efficacy/frequency estimates, rare-effect lists, comparisons or individual eligibility to make the demo look fuller. If a topic is not supplied, keep it unavailable. Separate rights clearance from evidence/translation review and from qualified clinical approval.

User journey (no patient facts required):

1. Open Patient Explainer directly and choose language/category.
2. Choose “Benefits”, “Possible side effects” or “How coverage is checked”.
3. If the reviewed claim requires product context, ask one catalogue-supplied product question with “I don't know”; never guess a product. Otherwise show the supported answer immediately.
4. Offer follow-up topic chips, e.g. switch from benefit to side effects or show sources. Keep at most one current question and a bounded short turn list.
5. “What applies to me?” returns the explicit personal NO-GO/manual-review state. It does not call native rules, reuse a prototype verdict, imply doctor referral, or require a personal assessment to continue education.

Insurance content is **general information only**: no “covered”, “self-pay”, “vaccinate now”, reimbursement promise or price for the individual. Reuse explicit editable service date only when explaining a date-applicable policy; it may remain null for general process information. Do not add a second date form just for this MVP. Before2027 unknown remains unknown. Do not change Task06 service-date handling.

Out of scope: free-text medical interpretation, chat/model endpoint, new login/storage/telemetry, open web retrieval, automatic translations, all-category completeness, symptom triage, personal eligibility/coverage/referral, new clinical calculations, separate export/history system. Reuse existing source display/print only if its unknown/NO-GO handling passes; otherwise keep education on-screen.

## Task1 — Evidence handoff and ready/not-ready decision

**Owner:** Member3 + source-permission owner; Codex validates metadata; language reviewers verify content. **Files:** private educational catalogue under existing ignored data/processed path; no new public medical-content file. **Produces:** immutable reviewed educational snapshot, exact hash, claim/product/topic/language applicability and rights record.

- [ ] Member3 identifies supported claims/wording for the chosen category and all three topics; marks missing topics/languages explicitly unavailable. No content invention by implementers.
- [ ] Permission owner establishes reproduction/translation/local tablet/print scope. A public URL or Git-ignore is not permission.
- [ ] Validate each present claim resolves actual evidence, correct source role/date/locator/product and reviewed language. Keep raw date precision. Use existing evidence validation; no extraction rerun.
- [ ] Freeze and hash the small private snapshot. If evidence/rights are not ready, keep the catalogue empty and ship only the honest unavailable/manual-review journey if independently tested.

**Ready check:** a claim is usable only if review, rights, source and selected language all pass. This is scoped educational verification, not personal or production approval. No evidence-ready status is claimed today.

## Task2 — Small local assembler, independent of personal results

**Owner:** Codex after implementation assignment; no Claude paths. **Files:** create integration/educational-conversation.mjs and tests/conversation/education.test.mjs; reuse integration/conversation-v0.d.mts and existing evidence helpers. Do not change js-demo-adapter or shared v1 schemas for this slice.

**Interfaces:** proposed `createEducationalConversation({catalogue, templates}) -> {respond(request)}`; request/response use conversation-v0.d.mts. Catalogue is a trusted validated local snapshot with evidence bindings; templates provide reviewed UI/process wording. No patient context or personal-rule function is accepted. NO-GO fields remain fixed. A future permitted personal route is reserved for existing adapter integration, not implemented here.

- [ ] Write synthetic tests before code: supported nonmedical fixture -> source-linked response without assessment_ref; missing catalogue/claim/citation/rights/language -> unavailable/abstained; no personal output under forged flags or mixed/personal intent.
- [ ] Execute failing tests, then implement deterministic claim selection/response assembly only; no clinical schedules/thresholds or prose-generated assertions. Handle applicability/product follow-up from reviewed catalogue metadata, not a new medical algorithm.
- [ ] Reuse existing source IDs/metadata/allowlist and validate claim support before rendering; do not rebrand a generic portal URL as evidence. Check no orphan IDs/incorrect language/product, preserve original dates and independent insurance labels.
- [ ] Execute synthetic tests and existing adapter/privacy checks. Validate bounds (e.g. maximum six displayed local turns, no persistence/network), malformed input and reset semantics. Record real results, never clinical expectations from implementation output.

**Estimate:** 1.5–2.5 focused Codex hours if reviewed snapshot/metadata are ready. This estimate covers the guided slice, not the broader Task07 architecture. No clinical-content work begins early to meet the estimate.

## Task3 — Patient Explainer reuse, scheduled after Task06

**Owner:** Claude only, after Task06 stability and ownership hold resolution. **Proposed files:** existing frontend/src/features/explainer/Explainer.tsx, patientInfo.ts only if needed for catalogue interface, frontend/src/i18n/ui.ts and relevant existing tests. Claude chooses the smallest actual diff; Codex does not edit these files.

**Consumes:** current proposed response type + local responder; same existing private loading mechanism, with education loading independent of any personal assessment result. **Produces:** standalone educational entry and topic/product follow-ups, existing source cards/language UI/manual guidance.

- [ ] Test direct navigation with results=null and missing clinical bundle: supported educational catalogue works; unavailable education produces explicit manual fallback, not blank panel. Never expose personalised prototype handout as fallback.
- [ ] Reuse existing layout/language selector; remove assessment-completion dependency for education only. Separate educational and personal state/labels; preserve Task06 routes.
- [ ] Render only structured response claims, uncertainty and registered citations. Use existing text escaping; no user-supplied HTML, raw source URLs or new network endpoint. Keep all four UI languages including localised “unavailable”.
- [ ] Support one conditional product question + follow-up topic chips, unknown/review-later, source toggle and reset. Keep relevant answers through locale switches; clear stale outputs when category/product/source snapshot changes.
- [ ] Run focused existing Explainer tests + new journey tests, then current frontend regression/build. Provide exact integrated immutable SHA and launch instructions.

**Estimate:** 1–2 focused Claude hours, **only in a slot Claude confirms after Task06**. No assumption that Claude is currently free or the hold lifted. If no slot, omit this extension rather than disrupt Task06.

## Task4 — Independent acceptance and deadline freeze

**Owners:** Codex for executed engineering checks, language reviewers for meaning, Fenrir for independent acceptance; team lead owns final demo scope. **Files:** reuse existing docs/qa execution ledger/instructions, not a new framework. No personal NO-GO removal in this task.

- [ ] At exact integrated SHA demonstrate no-assessment education -> supported topic -> required product/unknown follow-up -> second topic -> source -> language -> reset.
- [ ] Independently check missing/invalid rights/evidence/language/product, fake citation, source-content instruction, corrupted private snapshot, mixed/personal request and stale personal state never create personal vaccine/referral/coverage prose.
- [ ] Exercise DE/FR/EN/IT; compare claim IDs, product limits, dates/qualifiers and uncertainty, not only translated labels. Human language/content review remains separate from engineering tests.
- [ ] Keyboard/focus/screen-reader labels, offline/unavailable fallback, same screen/print caveats, and cold/warm target-iPad timing. Aim30seconds, maximum60 per existing requirements; record measurements rather than promise them.
- [ ] Run required existing regression/build/privacy checks. Record engineering/source/permissions/independent acceptance separately; failures keep affected feature hidden/unavailable. Do not alter RT identifiers or import older PASS claims.

**Estimate:** 1–1.5 focused hours after exact integrated SHA plus available independent/language reviewers. Full security/load certification is not in scope; no claims beyond executed bounds. Total narrow engineering estimate **3.5–6 hours**, excluding waiting, evidence/rights/translation review, Task06 and fixes.

## Deadline control and fallback

Proposed checkpoints, all **Europe/Zurich**, to be confirmed by owners in Issue7 (not scheduled promises):

- **Saturday5Dec18:00:** evidence/rights readiness and Claude post-Task06 slot decision. If incomplete, constrain missing topics/languages to unavailable; no new medical content. If no safe Claude slot, do not integrate Task07B.
- **Saturday5Dec22:00:** stop expanding categories/products/topics. Integrate only the one tested vertical slice, or retain current tested product with extension absent.
- **Sunday6Dec04:00:** freeze exact demo candidate for independent checks, private evidence identity and rehearsal. Fix blockers only; remove/disable failed educational slice if necessary.
- **Sunday6Dec06:00:** final demo scope/packaging decision, preserve two-hour buffer to **08:00 submission**. No unattended merge/deploy or hidden gate relaxation.

These cutoffs reserve contingency inside the remaining time, not authorisation for release. Finishing earlier is preferable; a late evidence arrival does not justify skipping review. A no-content educational shell can demonstrate transparent abstention but must not be described as a functioning evidence-backed medical conversation. If even that cannot be independently tested without Task06 disruption, defer the extension and keep the accepted plan as a future deliverable.

## Immediate handoff / completion criteria

Plan-only deliverable now: Member3 supplies mini-pack and permissions; Claude acknowledges scope and a later slot; Codex prepares no medical content or runtime in this task. Before any implementation, confirm exact adapter/frontend baseline and current Issue7 messages. No extra architecture work is necessary.

Smallest successful demonstration: independently tested standalone education for **one category and only its reviewed topics**, genuine follow-up, claim citations, four-language uncertainty, visible personal NO-GO/manual review. All requested education topics have supported or explicit unavailable states. Expanding to category2 is optional only after this is stable and evidence-ready. Personal assessment never required to reach education; future permitted personal assessment remains exclusively through the validated adapter. Plan does not claim content, implementation or acceptance complete.
