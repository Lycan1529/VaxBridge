# Independent QA framework

The four Fenrir originals are adopted as the project's independent QA baseline and preserved byte-for-byte: [plan](QA_TEST_PLAN.md), [acceptance](ACCEPTANCE_CRITERIA.md), [safety matrix](SAFETY_TEST_MATRIX.md), [demo checklist](DEMO_READINESS_CHECKLIST.md). Their original NOT RUN status and severity classifications are unchanged. SHA-256 fingerprints are in [traceability.json](traceability.json).

Use [traceability](TRACEABILITY.md) for partial existing coverage and missing acceptance work, [supplementary cases](SUPPLEMENTARY_CASES.md) for QA-X01–QA-X06, [issue register](ISSUE_REGISTER.md) for P0/P1/P2 triage, and [execution instructions/receipts](EXECUTION.md) for reproducible runs. No complete Fenrir acceptance case is marked PASS by this integration.

Three independent gates:

1. **Engineering verification:** tests, schema/provenance integrity, failure handling, adapter isolation, reproducibility. Synthetic properties can be tested without clinical approval.
2. **Source verification:** locate/hash/version/authority/applicability, preserve conflicts; extraction and quote matching are not independent verification.
3. **Qualified clinical/legal approval:** source owner plus independent reviewer signs expected cases and approved rule activation. Software authors and self-reported activation flags cannot supply this approval.

JavaScript remains the proposed sole runtime. Python is ingestion/evidence validation/independent testing infrastructure. The legacy Python reference tests are not proof of JavaScript behavior. Existing native/React suites are mapped in [NATIVE_TEST_MAPPING.md](NATIVE_TEST_MAPPING.md) as limited evidence, never a qualified clinical oracle. No new engine or runtime implementation is introduced.

Acceptance AC01–AC12 retain their matrix links. Original `T01` means a timing case in this framework; evidence source `T01` means the cantonal workbook. Keep namespaces explicit in receipts.

Fenrir’s subsequent [runtime audit](TASK02_RUNTIME_SAFETY_AUDIT.md) is separately preserved unchanged. Its [RT01–RT13 reconciliation](RUNTIME_AUDIT_RECONCILIATION.md) and machine-readable map keep the independent ledger **0 PASS, 0 FAIL, 2 BLOCKED, 11 NOT RUN**; engineering checks do not alter it.

## Current team-lead demo decision
The [demonstration scope](DEMONSTRATION_SCOPE.md) supersedes blanket formal clinical-signoff prerequisites for fictional hackathon functionality. Preserve the original QA documents and historical receipts; report source/demo verification and clinical approval separately. Supported demo rules may run while qualified clinical approval remains not approved. Safety/source-integrity failures and unsupported/conflicting branches still cannot produce actionable outputs.
