# API / local interface proposal — v1
There is no HTTP API or backend server in this foundation. These are proposed function boundaries; transporting patient data requires separate approval.

| Operation | Input | Output |
|---|---|---|
| assess | PatientContext + vaccine category + explicit assessment_date | VaccinationAssessment |
| extractBooklet | Approved local fictional image | BookletExtractionResult (unconfirmed candidates only) |
| explain | Validated VaccinationAssessment + de/fr | PatientExplanation referring to the same assessment_id |

All twelve contracts are in schemas/v1; schema_version is 1.0.0. Reject extra fields and invalid enum/date values. Missing required fields are validation errors; unknown field values use explicit states. Rule absence yields unknown outputs with reasons and missing_information. Invalid input is distinct from a valid uncertain assessment. No uncaught exceptions or invented success results.

A future HTTP adapter would validate on entry and exit, use structured validation errors without echoing patient content, and disable storage/logging. Endpoint paths and transport are intentionally undecided. Breaking schema changes require a new major version and consumer migration. Language is presentation only; changing it must not recalculate eligibility.

## Task 02 ready for Claude (Python library, no HTTP transport)
```python
from backend.evidence.registry import EvidenceRegistry
from backend.rules.engine import Engine, assess_request
response = assess_request(Engine(EvidenceRegistry()), patient_context, "influenza")
```
`Engine.assess(context, vaccine_category)` returns unchanged VaccinationAssessment v1. Context assessment_date is explicit. The local adapter returns `{ok: true, assessment: ...}` or `{ok: false, error: {code: "INVALID_INPUT", fields: []}}`; exception strings and patient values are never echoed in errors. This adapter envelope is a documented integration proposal, not a change to shared schemas or approved HTTP endpoints.

`reason` and `follow_up_questions` currently hold language-independent codes, not patient-facing prose: INFORMATION_MISSING, NO_APPLICABLE_VERIFIED_RULE, RULE_OR_EVIDENCE_UNVERIFIED, CONFLICTING_VERIFIED_RULES, NO_VERIFIED_SAFETY_POLICY, PROVIDE:<field>. missing_information contains field paths or verified_applicable_rules/resolve_source_conflict. A matched rule's reason is a reviewer-supplied code. Future D02 results are prefixed PROSPECTIVE_2027: and retain the actual future assessment_date; both must be visible in presentation. Localize labels in Claude's layer; never infer medical facts from a code.

Synthetic response: tests/fixtures/synthetic/unknown-assessment.json. Regenerate with `python -m scripts.synthetic_assessment`. All dimensions initially remain unknown; no loading failure should appear as a negative medical answer. Source citations remain empty when no evidence exists. Same underlying assessment_id must be retained across German/French presentation.

Frontend code and schemas are unchanged. Proposals requiring team approval: dedicated reason-code enums, typed safety-rule conditions, section-only evidence locators and a future transport/error-envelope schema. Until approved, do not add fields or silently rename existing ones.

Catalogue preparation now supports the supplied workbook through `inspect_pack_metadata(path, pack_root)`. This is an internal inspection report, not an assessment API or a new shared schema. Raw catalogue rows and source excerpts must stay in ignored data directories. Presentation material calls for device-local patient processing; the Python library remains an offline preparation/test interface, with no permission implied for shipping patient context to a server.

## Urgent architecture-alignment update
The single runtime is now proposed to be JavaScript; Python remains offline validation/preparation/reference QA. `integration/js-v1-adapter.mjs` provides the existing v1 assessment/error envelope without changing fields, and separate unconfirmed extraction mapping. It is quarantine-only until native safeguards and evidence/activation are approved. React currently bypasses it and is not migrated. No Python HTTP transport is included. See JS_RUNTIME_INTEGRATION.md and ARCHITECTURE_ALIGNMENT.md for real invocation and blocking native/shared type differences.
