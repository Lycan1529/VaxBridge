# Backend boundaries (placeholders)
No server or active clinical/legal rules are implemented. Task 02 adds the local fail-closed engine described below. `rules/` is reserved for separate clinical, canton and insurance evaluators; `safety/` for reviewed escalation; `evidence/` for local verified-source lookup; `booklet/` for approved extraction and pharmacist confirmation.

FastAPI is deferred pending privacy clearance. Offline schema tooling lives in scripts/. Do not add source-pack content, inferred medical rules or patient data here.

## Task 02 library
The local ingestion pipeline, evidence registry, condition interpreter and fail-closed engine are now implemented. There is still no server, OCR or activated real clinical/legal/safety rule. `rules/history.py` validates history integrity, not vaccination intervals. `safety/policy.py` detects gaps; it cannot clear medical safety. Public interfaces and synthetic fixtures are documented in docs/API_CONTRACT.md.
