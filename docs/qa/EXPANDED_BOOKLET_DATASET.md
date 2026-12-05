# Expanded booklet dataset verification

Prepared 5 December 2026. Educational catalogue remains frozen at27 candidates and checksum `9b6dd9ddee5eef917933c0f5824ef6bf9ef78101fe91feb470469b7683b27bc3`. No runtime/frontend changes or personalised-output approval.

## Inventory and provenance

Connected Drive folder listing contains28JPEGs:12original B1–B5 images and16added images. All28complete raw files were downloaded privately, matched to listed sizes, checked as JPEG images, decoded for dimensions and SHA-256 hashed. No byte-identical duplicates. This does not establish absence of duplicate vaccination events or visually similar images.

| Added case | Images | Allocation |
|---|---:|---|
| B7 |2|Independent development source review|
| B8 |2|Independent development source review|
| B9 |3|Independent development source review|
| B10 |2|Proposed Fenrir holdout|
| B11 |3|Proposed Fenrir holdout|
| R1 |2|Proposed Fenrir holdout|
| R2 |2|Proposed Fenrir holdout|

The team lead confirmed in this conversation that all seven cases, including R1/R2, are fictional practice material and covered by the existing authorised extraction workflow. Confirmation is retained privately. GSK provenance is the team lead's attribution, not an independently authenticated folder-ownership claim. Drive access/download capability alone was not treated as processing authorisation. Permission does not extend to unrelated providers, public assets, GitHub source content, real patients or acceptance approval.

Original images are copied unchanged into a separate original cohort directory; added files are separate. Previous original-image bytes/checksums were unavailable in this workspace, so historical equality to the earlier uploads cannot be established. The12retrieved originals form an explicitly dated baseline, not a claim that no prior version changed. This addition is distinct from the original source-pack/data-freeze revision.

## Independent expected records

Direct Codex source review of7authorised development images prepared40transcribed entries, without consulting Claude extraction results. Private records preserve raw vaccine labels/dates, date precision, source image SHA-256, physical page, original-image pixel row regions and uncertainty. Two-digit years remain unresolved instead of silently choosing a century; year-only statements remain partial dates. Proposed row annotations require a second reader's visual accuracy check. Records are all Needs review, pharmacist-confirmation false and usedInAssessment false.

These are source-derived extraction expectations pending independent second-reader review, not clinical expected outcomes, approved doses or integrated acceptance results. No patient identifiers or source entries are included in this public report. The private reviewer worksheet explicitly covers declared versus documented history, multiple dates sharing one row, sticker expiry versus administration date, component checkboxes versus dose count, non-chronological page order, historical versus current context, antigen/subtype distinctions and unsupported-category evidence. No application expected result was hardcoded from these records.

## Unseen acceptance reservation

B10/B11/R1/R2 total9images. Codex downloaded and hashed them but did not visually inspect, OCR or transcribe their content. Their expected_events remains null. Proposed reservation was sent through Issue7; Fenrir and Claude acknowledgement and prior-exposure declarations are pending. Do not label these globally unseen until they confirm. Authorised R1/R2 are now proposed holdouts rather than permission-quarantined cases.

Fenrir should privately prepare source expectations before exercising the immutable integrated candidate. Keep case-level expectations inaccessible to implementation tuning; do not post them in GitHub comments. Record extraction/date/duplicate/source-region errors, unresolved items, manual corrections, chronological ordering and exclusion of unreviewed/rejected entries. Retain original image identity and actual app revision. No acceptance PASS/FAIL is inferred here; status NOT RUN.

## Private artefacts and reproduction

Under ignored `data/raw/booklet-expansion/`: original/ and added/ images. Under ignored `data/processed/booklet-expansion/`: folder metadata, download receipts, inventory.json, original-baseline.json, permissions-and-provenance.json, independent-extraction-expectations.json, holdout-reservation.json, SHA256SUMS.images, SHA256SUMS, rebuild scripts and validate-private-records.py. Source names, Drive file IDs, subject data and image regions stay private.

Inventory SHA-256: `b7b857972ee84caa7ae465a6f0baca0a89979752f14200893da7b9ae4920d62a`.

Independent expectation SHA-256: `68170d4beb7cf8dd37bcb4fe9bcbd250182418c4fbe2fb0ea8bb64efdcca8d7e`.

Run from repository root:

```sh
sha256sum -c data/processed/booklet-expansion/SHA256SUMS.images
python data/processed/booklet-expansion/validate-private-records.py
node --test tests/timeline/review.test.mjs
.venv/bin/python -m scripts.check_privacy
```

Executed:28image identities/sizes validated;40expected record references/regions/IDs structurally validated;9holdouts confirmed uninspected by Codex;14existing timeline engineering tests passed; privacy scan and diff whitespace checks passed. No real expanded-dataset extraction endpoint or integrated browser workflow was exercised. No source files committed, public assets added, new architecture, merge or deployment.

Next: Fenrir/Claude acknowledge reservation and prior exposure; second reader checks development expectations/crop annotations; Claude runs authorised development-format integration checks and supplies exact corrected candidate; Fenrir independently tests the reserved cases under Task04. Personalised-output NO-GO remains unchanged.
