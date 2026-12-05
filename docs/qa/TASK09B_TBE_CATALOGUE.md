# Task 09B — private TBE education candidates

Reconciled against boundary baseline `5403b6719270b96355ed3bd26cf99443dbca3ea9` on 5 December 2026. Source-text correspondence is distinct from independent medical/content approval. No claim or language variant is activated.

| Existing PE ID | Local original reference | Reconciliation |
|---|---|---|
| PE-TB-03 | X01, p7 §5.4 | Qualitative prevention wording supported; four drafts retained pending review. No efficacy estimate or individual indication. |
| PE-TB-06 | X01, p10 §9.1; formulation context p7 §6.1 | Four candidate drafts corrected to distinguish most frequent injection-site reaction from other common reactions and retain exclusive >18 scope. Exact adult formulations only. |
| PE-TB-14 | D02, p2 §2 items 1–2; applicability p14 §4.11 | Two necessary reimbursement conditions only. Effective 2027-01-01; explicit independent service date required. No individual coverage, canton, medical-order or price conclusion. |

Local byte identities:

- X01, edition 8 July 2024: `0afc219664d30ef4b688b24c166588189d6ad6d3b9d5c74d99ec9fc930a01856`.
- D02, version 1 January 2027 replacing 1 July 2026: `0f7bf2abd18ece46c7223a175a18ea7d490300a46993e1407e288628d1641b5b`.

D02 publication date remains unknown in the reconciled record. Effective date is not substituted for publication date. Current supersession and product information have not been independently established.

## Private artefacts

Ignored directory `data/processed/task09b/` contains candidate-catalogue.json, claim-verification.json, source-checks.json, source-pages.json and SHA256SUMS. The supplied review and original drafts remain private; corrected drafts are separate from originals. No restricted passages or translations are included in this report.

Candidate catalogue SHA-256: `5f26599fb444929dde07b6991421bcdf8202abb5b04abe6d2d63bf4499d3c22c`.

Three candidate claims, twelve language drafts, zero independently approved language variants, zero runtime-ready claims. All six permissions default false independently: local display, adaptation, translation, external processing, print, QR. Reviewers and approval dates remain null. Existing Task09 67-entry registry is preserved.

## Minimal boundary extension and Claude handoff

Optional `claim.product_refs` is an exact allowlist. Optional `claim.population.min_age_exclusive` requires a known integer `request.population_age_years` above that boundary. Legacy product_ref remains supported. These selectors are passed to the local authorise callback for validation against trusted context, but are not included in the provider payload. Unknown product/population abstains. No new clinical decision engine exists.

The existing product registry combines adult and paediatric aliases within product families. Family matching cannot establish the adult formulation. Candidate product_refs currently preserve source labels and are not approved canonical product IDs. Member 3 must establish exact formulation mapping and current product information before activation.

Claude must adopt the controlled helper in the owned server path, validate local authority/context selectors, keep service date distinct and visibly label prospective policy enquiries. Four-language starter questions without an eligible claim must refuse. This work does not establish integrated frontend acceptance or alter personalised NO-GO. No frontend-owned files changed.

## Executed checks

- New applicability regression first failed on unknown facts, then passed after the boundary fix.
- `node --test tests/release/policy.test.mjs tests/conversation/controlled.test.mjs tests/timeline/review.test.mjs`: 32 passed, zero failed. Synthetic providers only.
- Four locales preserve citation/claim identity; unsupported topics, unknown/paediatric products, age 18/unknown, invalid or pre-2027 service dates abstain. Personal assessment remains gated; display/provider permission does not grant print/QR.
- Private candidate probe: all 12 topic/locale selections abstained; zero provider calls.
- `.venv/bin/python -m pytest -q`: all collected tests passed.
- Schema validation: 12 schemas and local references passed. Privacy scan and diff whitespace check passed.

These are engineering checks, not translation accuracy approval, independent clinical review or live application acceptance. Existing CV/RT acceptance ledgers are unchanged. No live provider request or source transmission performed.

## Outstanding evidence-owner actions

Member 3/mentors: independently review the three interpretations; resolve exact adult product mapping and current information/supersession; obtain DE/FR/EN/IT language review, including official FR/IT legal terminology; separately document reproduction/adaptation/translation and each display/external/print/QR permission. Only then may eligible claim/locale/channel combinations be considered for activation. Unsupported serious effects, numerical frequencies and personalised outputs remain unavailable.
