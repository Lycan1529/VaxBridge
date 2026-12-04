# Deterministic rules specification
No clinical or regulatory rule is implemented in Task 01.

Each rule has a unique rule_id, version, vaccine category, explicit machine-readable conditions, conclusion, reason, missing_information, evidence and effective interval. Verification status must be verified before a conclusion is authoritative. Conditions use a small future interpreter with explicit field/operator/value; never eval arbitrary source expressions.

Evaluate against an explicit assessment date and validated PatientContext. Effective intervals use [effective_from, effective_until); null effective_until means no known end. Missing/unknown/contradictory conditions propagate uncertainty. Distinguish false from unknown. A missing applicable rule returns unknown, never “not recommended”, “not permitted” or “not covered”. Conflicting applicable verified rules return contradictory and require review; do not silently choose one.

Clinical, cantonal, insurance and safety rule sets evaluate independently. Cantonal rules include canton, permission, medical_order and doctor_required. Insurance uses the assessment date independently of clinical recommendation. Safety may require escalation even when other dimensions are positive. Every evaluated conclusion records input fields, matched rules and citations in CalculationTrace. Do not put real patient values into logs.

Source verification includes passage support, exact page or worksheet/cell, source ID, document version/date and effective dates. The engine must reject unverified or out-of-period decision provenance. Schema validity alone does not establish medical truth.

Future tests: empty rule sets, missing inputs, contradictory sources, each vaccine category, each canton/category combination, boundary dates (2026-12-31/2027-01-01), extraction correction, safety escalation and identical bilingual assessment IDs.

## Task 02 implemented interface
`Engine(registry, rules=(), activated_rule_ids=(), rule_set_version=...)` accepts bundles `{kind: ClinicalRule|CantonalRule|InsuranceRule, rule: <unchanged schema object>}`. No real rules are supplied. `assess(context, vaccine_category)` returns VaccinationAssessment v1 with explicit assessment_date, independent decisions and six trace steps. All input/output stays in memory.

Only explicit activation plus a valid rule, matching verified primary evidence, known conditions and applicable dates can yield definitive results. Missing fields block affected dimensions; missing canton blocks cantonal/order/doctor decisions without substituting a federal insurance result. Missing age/health/history conservatively blocks evaluation. False predicates produce no conclusion, not a negative recommendation. Unverified evidence or unresolved predicates produce unknown. Conflicting verified matched outcomes produce contradictory.

The condition interpreter accepts only explicit supported fields and equals/in/contains/numeric comparisons. It never evals code or coerces an unknown to false. Supported derived field vaccinated_categories uses confirmed, dated history only. No vaccination interval, dose schedule, contraindication or brand logic is implemented.

Safety policy reports information gaps and always returns unknown until a reviewed typed safety-rule interface is approved. It does not diagnose or manufacture referrals. Actual safety clearance and clinical interval rules are unfinished.

Concept mapping without enum changes: up-to-date→not_due; booster-due→due; catch-up→recommended only after a reviewed rule, preserving the distinction in the rule reason code. Information missing→unknown + missing_information. Coverage-not-confirmed is unknown, never automatically not_covered. No up-to-date/booster/catch-up calculations ship today.
