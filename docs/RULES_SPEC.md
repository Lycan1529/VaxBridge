# Deterministic rules specification
No clinical or regulatory rule is implemented in Task 01.

Each rule has a unique rule_id, version, vaccine category, explicit machine-readable conditions, conclusion, reason, missing_information, evidence and effective interval. Verification status must be verified before a conclusion is authoritative. Conditions use a small future interpreter with explicit field/operator/value; never eval arbitrary source expressions.

Evaluate against an explicit assessment date and validated PatientContext. Effective intervals use [effective_from, effective_until); null effective_until means no known end. Missing/unknown/contradictory conditions propagate uncertainty. Distinguish false from unknown. A missing applicable rule returns unknown, never “not recommended”, “not permitted” or “not covered”. Conflicting applicable verified rules return contradictory and require review; do not silently choose one.

Clinical, cantonal, insurance and safety rule sets evaluate independently. Cantonal rules include canton, permission, medical_order and doctor_required. Insurance uses the assessment date independently of clinical recommendation. Safety may require escalation even when other dimensions are positive. Every evaluated conclusion records input fields, matched rules and citations in CalculationTrace. Do not put real patient values into logs.

Source verification includes passage support, exact page or worksheet/cell, source ID, document version/date and effective dates. The engine must reject unverified or out-of-period decision provenance. Schema validity alone does not establish medical truth.

Future tests: empty rule sets, missing inputs, contradictory sources, each vaccine category, each canton/category combination, boundary dates (2026-12-31/2027-01-01), extraction correction, safety escalation and identical bilingual assessment IDs.
