# Task 09C — eight-category private education catalogue

Reconciliation on 5 December 2026 extends Task09/09B without changing controlled Q&A architecture or frontend-owned files. All 67 original research records remain intact. All candidates remain disabled: no approval or permission records were supplied.

| Category | Benefits | Side effects | General insurance process |
|---|---|---|---|
| TBE | PE-TB-03 | PE-TB-06 | PE-TB-14 |
| Influenza | PE-FL-03 | PE-FL-06 | PE-FL-10 |
| COVID-19 | PE-CV-02 | PE-CV-07 (new) | PE-CV-06 |
| Zoster | PE-HZ-04 | PE-HZ-05 | PE-HZ-07 |
| dT/dTpa ± IPV | PE-DT-01 (no IPV claim) | PE-DT-04 unavailable | PE-DT-05 |
| Pneumococcal | PE-PC-01 | PE-PC-04 | PE-PC-05 |
| Meningococcal | PE-MN-02 | PE-MN-03 unavailable | PE-MN-04 |
| RSV | PE-RS-09 (new adult claim) | PE-RS-05 | PE-RS-08 |

24 topic slots: 22 candidate claims and two explicit unavailable slots. Each populated candidate has four draft language variants, not four approved translations. Existing PE identifiers are preserved. NEW-CV-SAFETY maps to PE-CV-07; NEW-RS-ADULT-BENEFIT maps to PE-RS-09. These do not replace earlier evidence or maternal RSV interpretations.

## Source reconciliation and limitations

Four BAG HTML pages were downloaded and hashed locally: influenza, COVID-19, adult vaccination and invasive meningococcal disease. Exact local passages and section locators are held privately. Snapshot hashes identify retrieved bytes, not an inferred edition. Publication dates remain unknown; newly retrieved web snapshots are outside the original frozen pack pending scope review. The new influenza HTML hash differs from prior X07; both snapshots are preserved rather than overwriting its citation.

The official full Swissmedic summaries were inspected through the web tool: Shingrix edition 29 April 2022, Prevenar 20 edition 29 November 2024, Abrysvo edition 4 February 2025. Direct HTML/PDF downloads returned HTTP 404 in this environment. Original byte hashes therefore remain null. Private tool-text snapshot hashes are explicitly separate and must never be presented as original-document hashes. Summary reports are not current product information; later indication extensions must not silently replace original population scopes.

Local D01/D02/D03/D05 originals were re-read and hashed. D02 general process conditions remain p2 §2, applicable from 1 January 2027. Confirmed category locators: influenza p6 §4.6; COVID p17–18 §4.16; zoster p19 §4.17; dT p4 §4.1, pertussis p5 §4.2, polio p5 §4.3; pneumococcal p10 §4.8; MenACWY p12 §4.9; MenB p13 §4.10; RSV p21 §4.20. Category applicability is not inferred from the shared process. D02 RSV adult exclusion and maternal exception are explicitly retained as a restriction; no personal coverage conclusion is enabled. D03/D05 do not establish patient-education approval or permission.

## Wording and applicability findings

- COVID benefit: candidate translations adjusted to preserve BAG's stronger limitation on protection against infection; independent four-language review remains pending.
- Prevenar 20 benefit: all four candidate drafts now state the original summary's age 65+ scope. Covered serotypes remain explicit; no protection against all pneumonia is asserted.
- TBE's prior frequency distinction and exclusive >18 restriction are preserved unchanged.
- Shingrix: product-specific; source distinguishes age50+ and age18+ increased-risk groups and prior VZV-immunity context. The existing age-only selector cannot establish the entire population scope; keep disabled pending reviewed applicability.
- Influenza injected/inactivated and COVID adapted-mRNA formulations require exact product mapping/current label review. Family names alone are insufficient.
- Abrysvo adult60+ benefit remains separate from maternal/infant protection, Arexvy and antibody products. The original summary does not resolve population-specific adverse-reaction interpretation; PE-RS-05 remains disabled.
- dT versus dTpa protection is product-dependent. IPV education and adult combination-product safety remain gaps. MenB and MenACWY adverse reactions must be sourced separately.

These checks establish source-text correspondence or identify uncertainty; they are not independent medical, language or permission approval.

## Shared insurance wording and integration

Seven new category-specific insurance candidates reference one private shared draft identity, EDU-GENERAL-INSURANCE-2027-01. Wording is materialised per category for the existing single-vaccine claim schema. Source/draft identity is deduplicated; no cross-vaccine schema or engine expansion is introduced. Prior TBE wording and parent ID remain intact.

Independent insurance_service_date is still required; unknown, invalid and pre-2027 dates cannot use this future version. The clinical assessment date cannot substitute for service date. Claude must retain visible prospective labelling and context validation during integration. Personalised outputs remain NO-GO.

All candidates retain pending content review, pending DE/FR/EN/IT review and null reviewer/date. Display, adaptation, translation, external processing, print and QR permissions are denied independently. A full passage or public URL does not grant these permissions. No runtime catalogue activation or provider transmission occurred.

## Private artefacts and verification

Ignored `data/processed/task09c/` contains candidate-catalogue.json, coverage-matrix.json, claim-verification.json, source-register.json, gaps-and-permissions.json, bound-passages.json, original-pages.json, source retrieval receipts, tool snapshots, execution-receipt.json, rebuild-candidates.py and SHA256SUMS. Original drafts remain under ignored data/raw/task09c. Rebuild script runs locally from repository root; it preserves Task09B and does not re-fetch sources. Verify artefacts from the private directory with `sha256sum -c SHA256SUMS`.

Catalogue SHA-256: `8856d1fc766646fdc8ffb6a8c80f9632c2039c970f60e6c97d93bc0c51115871`.

Executed engineering verification:

- Existing release/conversation/timeline tests: 33 passed, zero failed; includes eight categories × four locale identity and unsupported-topic checks using synthetic claims/providers.
- Private candidate probe: 96 selections abstained; zero provider calls, zero enabled claims.
- Full collected Python suite passed; 12 schemas/local references validated; privacy scan passed.
- Existing tests cover unknown product/age, citation binding, language/channel review, independent service dates, personal-output gating, stale response and print/QR separation.

These results do not approve real medical expected outcomes, translations or an integrated frontend. Existing independent CV/RT acceptance ledgers are unchanged.

## Required next actions

Member 3/evidence owner: supply current exact product information, adult dT/dTpa/IPV and separate MenB/MenACWY adverse-reaction evidence; resolve RSV population-specific safety; verify original Swissmedic bytes and supersession; review all four languages and product/population applicability; record each permission separately and decide new-source freeze scope. No blanket approval inferred.

Claude: reuse the existing controlled helper; do not load pending candidates as approved or bypass unavailable states. Integrate only eligible reviewed/permitted claim-locale-channel combinations after source identity and applicability gates are satisfied. Preserve separate dates and personal NO-GO. No frontend changes required by this catalogue preparation itself.
