# Task09D — product-specific education gap reconciliation

Baseline: `8db75e83f8bc573feaf811d62d27d07c1533c1b9`. Work performed locally on 5 December 2026. No frontend/engine files changed, no live model calls, no catalogue activation or personalised output approval.

## Reconciled candidates

| Stable claim | Existing parent | Source cohort / initial candidate restriction |
|---|---|---|
| PE-DT-04-BOOSTRIX | PE-DT-04 | Boostrix FI older-than-10 table column; adult-only candidate |
| PE-DT-04-BOOSTRIX-POLIO | PE-DT-04 | Boostrix Polio FI 10–93 cohort; initial adult18–93 candidate, combined dTpa-IPV only |
| PE-MN-03-BEXSERO | PE-MN-03 | Bexsero adolescent/adult safety subsection; indication ends at24; initial adult18–24 candidate, MenB only |
| PE-MN-03-MENVEO | PE-MN-03 | Menveo pooled11–55 safety analysis; initial adult18–55 candidate, ACWY only; 56–65 group not pooled |
| PE-DT-06 | PE-DT-01 research context | New polio-specific benefit claim within existing dtp runtime category; no schedule/individual indication |

All four reaction subsets are present in the applicable complete FI sections. Four proposed language variants per claim were compared for semantic correspondence, not independently approved. Boostrix Polio English candidate changes “discomfort” to “pain” to match the source and other three variants; original wording remains private. No frequency, serious-effect, triage or complete-list claim was added. Study cohort and authorised indication are distinct.

The consolidated private catalogue contains 27 disabled candidates, preserving all22 Task09C candidates and all67 original research records. The24 topic-slot matrix now links the two former side-effect gaps to separate product-specific candidates. Both slots remain unavailable at runtime pending review/permissions; unknown products and all other formulations remain unavailable. More complete drafts are not approval.

## Complete source retrieval and identity

Legacy showText URLs redirected to identical search-shell HTML. These shell hashes are recorded diagnostically and are not bound as FI evidence. The public site's own Medication/{pack}/GetDokumentSectionItems endpoint returned complete product-specific raw JSON containing every professional-information HTML section, including tables, indication, authorisation number and edition. Product identity and authorisation references match the requested documents. Raw responses are saved privately unchanged and SHA-256 hashed; precise section indexes and population subsection locators accompany each claim. This is a complete official API representation, not a search snippet or a locally generated replacement document.

| FI | Edition, month precision | Authorisation reference | Structured current record |
|---|---|---|---|
| Boostrix | September2023 | 00637 | authorised status observed |
| Boostrix Polio | July2023 | 00681 | authorised status observed |
| Bexsero | November2023 | 65730 | authorised status observed |
| Menveo | August2022 | 62502 | authorised status observed |
| MenQuadfi | December2025 | 68221 | authorised status observed |
| Revaxis | January2024 | 00646 | unresolved: structured endpoint HTTP500 |

No day, publication date or effective date was fabricated from month-only editions. Structured records are source observations, not independent registry approval or proof of marketing availability. Freeze-date availability and supersession remain to be established. Null or placeholder expiry/marketing fields do not prove availability.

The service also supplies original PDF URLs, but downloads were blocked by the network proxy with tunnel403, including a network-enabled retry. PDF hashes remain null. Do not present the raw API hashes as PDF checksums. Metadata-only hashes and locators are in [task09d-source-manifest.json](task09d-source-manifest.json).

BAG original polio HTML was retrieved successfully after initial503 failures. Its qualitative protection statement and disease description support the proposed general benefit; precise sections are Introduction, Krankheitsbild and Vorbeugung. Publication/edition date remains unknown; retrieval date is not publication date. No historical schedule was imported.

## Revaxis and MenQuadfi research

Full Revaxis FI: adult/child5+ booster indication after primary immunisation, not primary immunisation. Its own adverse-reaction section is retained privately; Boostrix Polio reactions were not substituted. Current authorisation/marketing status remains unresolved. No patient wording or translations were invented.

Full MenQuadfi FI: separate age2+ Table1, infant/toddler Table2 and older-adult paragraph identified. Adult research uses the former and adult context, never the infant table. Product currently shows authorised status in the structured record. Independent adult interpretation, approved wording/languages and permissions remain missing. No Menveo/Bexsero reaction extrapolation.

Pure dT and standalone IPV product safety/availability remain unresolved. These findings narrow gaps but do not justify category-wide safety answers.

## Existing boundary, minimal guard

Existing optional population.min_age_exclusive remains. Added optional population.max_age_inclusive to reject ages outside source-bounded product candidates, including malformed bounds. Both selectors require known integer age; exact product_refs still required. No second engine or new assessment contract. Local authorise callback must validate trusted fictional context. Claude retains ownership of integration, including canonical product IDs and context binding.

No insurance content changed: independent insurance service date, 1January2027 policy floor, prospective labelling and personal NO-GO remain intact. All six permissions (display, adaptation, translation, external processing, print, QR) remain individually denied. Content review and DE/FR/EN/IT reviews remain pending with null reviewers/dates. Current clinical approval status is unchanged.

## Private artefacts and executed checks

Ignored `data/processed/task09d/` holds consolidated candidate-catalogue.json, coverage-matrix.json, claim-verification.json, complete-sections.json, source-register.json, additional-product-research.json, gaps-and-permissions.json, execution-receipt.json, rebuild-candidates.py and SHA256SUMS. Raw unchanged responses/drafts are under ignored data/raw/task09d. Source-text material stays private. Rebuild locally from repository root using the retained inputs; verify processed artefacts with `sha256sum -c SHA256SUMS` from the private directory.

Catalogue SHA-256: `9b6dd9ddee5eef917933c0f5824ef6bf9ef78101fe91feb470469b7683b27bc3`.

- Maximum-age regression reproduced acceptance above a declared upper bound before the fix, then passed after the fix.
- Existing release/conversation/timeline suite:34 passed, zero failed; synthetic claims/providers only.
- Private27candidate ×4locale probe:108 abstentions, zero provider calls, zero enabled claims.
- Full collected Python suite passed;12schemas/local references validated; privacy scan and whitespace checks passed.

Engineering checks do not approve medical expected outcomes, translations or the integrated application. CV/RT acceptance ledgers remain unchanged.

## Smallest cleared pathway and remaining actions

No fully cleared pathway can be activated from these drafts: actual independent content/language and channel permission records are still absent. Prioritise one product-independent benefit (TBE or polio), one genuinely reviewed locale and documented display/adaptation/translation/external-processing permissions as applicable. Existing safe abstention remains the current demonstration behaviour until those records and integrated acceptance exist; no qualified clinical approval claim is required or fabricated for fictional education.

Member3/evidence owner: supply actual review/permission decisions, exact canonical formulation mapping, freeze/supersession decisions and Revaxis status evidence. PDF original transfer remains a source-integrity follow-up, not a reason to disguise complete API evidence as PDF evidence. Claude: adopt existing controlled helper only with eligible catalogue claims; preserve unavailable product/age/locale/channel states and personalised NO-GO. No frontend edits or architecture expansion requested here.
