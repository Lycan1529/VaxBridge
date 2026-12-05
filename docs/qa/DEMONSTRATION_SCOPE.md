# Hackathon demonstration verification scope

Effective team-lead decision, 5 December 2026. This supersedes earlier blanket requirements for qualified clinical sign-off before fictional demonstration functionality. It does not rewrite historical audit receipts or represent real-world approval.

## Three distinct review states

- `source_supported_demo`: interpretation reconciled against the frozen official pack and Team Member 3 evidence, with exact source locators, version/hash identity, applicable date/scope and source-derived expected outcomes. Enables only the supported demonstration branch for fictional inputs.
- `pending_or_conflicting`: unsupported, missing, contradictory, out-of-scope or temporally inapplicable interpretations stay non-actionable in the affected dimension. Other independently supported dimensions need not be suppressed.
- Qualified clinical approval is a separate field/process. Demo verification never sets it to approved. Future real-world use retains that gate.

The vocabulary is an integration target coordinated in issue #7; this document does not claim a runtime implementation already exists. Do not mutate frozen v1 verification enums to disguise demonstration support as qualified approval. Use an explicit versioned demo envelope/metadata when existing contracts cannot express the distinction; coordinate the concrete payload with Claude before implementation. Never fabricate publication/effective dates to satisfy a schema.

## Required demo behavior

1. One JavaScript runtime and mandatory validated adapter on every decision route. Python remains ingestion, evidence validation and independent QA.
2. A persistent visible fictional-hackathon-only label, including calculations and printed/exported outputs. No production mode activated by the demo path.
3. Explicit demo rule status and separate clinical approval state. Caller flags or unstructured/OCR text cannot grant activation; source/rule/bundle identity and applicable branch binding remain validated.
4. Exact source citations, traceable rule/branch IDs, inputs counted, anchor dates, interval units and resulting dates. Preserve original source wording and incomplete date precision.
5. Independent clinical, cantonal, insurance, medical-order, doctor-required and safety outputs. A medical order is not automatically a prohibition/referral. Never infer insurance service date from clinical assessment date or apply future rules retrospectively.
6. Missing/unknown/conflicting inputs are not false; unsupported conclusions remain unknown. Explicit pharmacist confirmation is required before booklet records influence decisions. Corrections/rejection invalidate stale linked history; late asynchronous results cannot cross patient/reset boundaries.
7. All eight categories have source-derived fictional positive, boundary and unknown cases where supported. A category represented only by blanket unknown does not establish functional coverage.
8. At least two supported calculation examples. Prioritise a confirmed TBE booster and an adult dT booster with nominal/interval anchors that agree; keep disputed primary-series product defaults and ambiguous influenza season boundaries out of the required pair unless independently established.

## Independent verification

Fenrir independently compares the demo outputs with source-derived expected cases. Report separately: engineering execution, source/demo verification, clinical approval, unsupported branches and safety failures. A fictional demo does not require a clinical approval signature merely to run a source-supported branch. A safety or source-integrity failure still blocks the affected output.

Existing Fenrir originals and RT receipts remain historical artifacts. In particular, the historical RT09 qualified-positive gate remains relevant to real-world approval; introduce demo-positive executions rather than pretending that qualified approval was obtained. Existing RT01–08/10–12 safety invariants continue to apply. RT13 metadata readiness remains a technical question, not automatically a blanket blocker for every clinical demo branch.

## Verification cases for the implementation handoff

| ID | Required observation |
|---|---|
| DEMO-QA01 | Supported fictional cases across all eight categories produce the source-derived clinical/demo result with exact provenance and a demo-only label. |
| DEMO-QA02 | Removing source/branch/snapshot/date support or introducing a conflict suppresses the affected conclusion; arbitrary approval flags cannot restore it. |
| DEMO-QA03 | Qualified clinical approval remains false/not approved even when demo results are functional; real-world mode remains unavailable. |
| DEMO-QA04 | Two calculations match independently computed source-derived anchors, units and calendar boundaries; include before/on/after controls. |
| DEMO-QA05 | Explicit confirmation and correction/rejection/late-OCR isolation survive actual UI handoff and reset. |
| DEMO-QA06 | Clinical date, insurance service date and evidence applicability are independent; unsupported coverage stays unknown without hiding supported clinical results. |
| DEMO-QA07 | Actual React routes use the validated adapter in DE/FR; neutral explanation and calculation agree with structured results. |

These are acceptance requirements, not execution receipts. Do not mark them passed before running the exact implementation. Restricted source-derived fixtures/passages stay in ignored local datasets; publish only permitted code, synthetic tests and aggregate results. No merge, production deployment or real patient use is authorized.
