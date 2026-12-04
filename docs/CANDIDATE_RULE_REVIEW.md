# Candidate rule review worksheet
Preparation format only; not a shared API/schema change or an activated rule set. No source-backed candidates are currently available. Keep completed records containing restricted passages in ignored local storage, not Git.

For each source-backed candidate record:

| Field | Reviewer requirement |
|---|---|
| rule_id / vaccine_category | Stable unique ID and one of the eight existing category enums |
| patient_conditions | Explicit source-supported predicates; preserve unknowns |
| age_boundaries | Inclusive/exclusive bounds and units; unknown if unspecified |
| intervals / dose_requirements | Original timing wording, units, dose count and prior-dose conditions; no inferred schedule |
| exceptions | Verbatim exceptions and applicability; unresolved conflicts remain explicit |
| supporting_passage | Exact original-language quotation, manually checked against the source |
| source_id / locator | D01–D05 or T01, exact page or worksheet/cell; preserve primary/secondary distinction |
| document_version / effective_from / effective_until | Verified document version and date boundaries; no guessed day from a month-only label |
| human_verification_status | unverified until independent team/mentor review; record reviewer and review date locally |

Record missing information, conflicting evidence, source checksum, and rule/evidence linkage alongside every candidate. Clinical, cantonal, federal insurance, order and safety conclusions remain separate. Review a candidate against the applicable source hierarchy and assessment date; do not use the same candidate's output as its test oracle. An extracted passage is not independently verified evidence. Activation is a separate explicit allowlist step after review, not a side effect of ingestion.

Current backlog: all eight categories blocked by missing originals. The ignored `data/processed/task02b/candidate-review-inventory.json` records zero candidates, zero independently verified rules and zero activated rules. Do not count this template or one empty slot per category as a clinical rule.
