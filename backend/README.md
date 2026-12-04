# Backend boundaries (placeholders)
No server or decision engine is implemented. `rules/` is reserved for separate clinical, canton and insurance evaluators; `safety/` for reviewed escalation; `evidence/` for local verified-source lookup; `booklet/` for approved extraction and pharmacist confirmation.

FastAPI is deferred pending privacy clearance. Offline schema tooling lives in scripts/. Do not add source-pack content, inferred medical rules or patient data here.
