# Shared contracts v1
Twelve Draft 2020-12 schemas in v1/. `$id` values use the reserved `.invalid` domain as stable identifiers, never as retrieval URLs. Local validation uses a registry and never fetches schemas over the network. VaccineCategory is a string enum; object contracts require schema_version `1.0.0`.

Known input values use `{ "state": "known", "value": ... }`; unknown/missing/contradictory inputs use a state and reason, with no guessed value. Dates are ISO calendar dates with format validation enabled. Extra fields are rejected.

Definitive decision statuses require at least one verified provenance record. Unknown outcomes may have empty provenance but still require reasons and missing_information. Rule records and citations can be unverified during preparation; that never authorizes use in an assessment.

Schemas define structure, not clinical truth. Offline semantic validation additionally checks effective intervals, reference consistency, confirmation of booklet candidates and validated explanation/assessment linkage. A source reviewer must still verify passages and rule correctness. See scripts/validate_contracts.py and tests/ for synthetic examples. No medical conclusions are supplied.
