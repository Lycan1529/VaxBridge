# API / local interface proposal — v1
There is no HTTP API or backend server in this foundation. These are proposed function boundaries; transporting patient data requires separate approval.

| Operation | Input | Output |
|---|---|---|
| assess | PatientContext + vaccine category + explicit assessment_date | VaccinationAssessment |
| extractBooklet | Approved local fictional image | BookletExtractionResult (unconfirmed candidates only) |
| explain | Validated VaccinationAssessment + de/fr | PatientExplanation referring to the same assessment_id |

All twelve contracts are in schemas/v1; schema_version is 1.0.0. Reject extra fields and invalid enum/date values. Missing required fields are validation errors; unknown field values use explicit states. Rule absence yields unknown outputs with reasons and missing_information. Invalid input is distinct from a valid uncertain assessment. No uncaught exceptions or invented success results.

A future HTTP adapter would validate on entry and exit, use structured validation errors without echoing patient content, and disable storage/logging. Endpoint paths and transport are intentionally undecided. Breaking schema changes require a new major version and consumer migration. Language is presentation only; changing it must not recalculate eligibility.
