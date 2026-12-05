# Safety
The hackathon demonstration may assess fictional vaccination cases using source-supported demonstration rules under the team-lead decision of 5 December 2026. It is not a clinically approved medical product and is not authorized for real patients. See [demo verification scope](qa/DEMONSTRATION_SCOPE.md).

- Unknown, missing and contradictory inputs remain distinct and cannot be coerced to false.
- Clinical recommendation, cantonal permission, medical order, insurance and safety are separate. One positive output cannot authorize another.
- Missing, unsupported, conflicting or out-of-period evidence prevents the affected conclusion. Source-supported demo verification is separate from qualified clinical approval; expose the reason, missing information and pharmacist review requirement.
- Rules must have stable IDs, exact passages, version/date, page or worksheet, effective dates and verification status. Official documents prevail; never resolve conflicts by model guess.
- Safety/escalation rules require source review. Do not invent contraindications, dose intervals, eligibility ages or canton permissions.
- The 2027 insurance reform is future policy at the 2026-12-05 assessment reference date. Unknown current coverage stays unknown without an applicable source.
- OCR candidates require pharmacist correction/confirmation. Confidence is not clinical verification.
- Patient explanations refer to one validated assessment in both languages, preserve uncertainty, and add no claims.
- No external AI, patient uploads, persistence or logging until explicit privacy and competition permission. Only synthetic contract fixtures are permitted in tests; booklet images are prohibited in Git.

Future release gate: independently reviewed clinical/regulatory rules, complete 26 × 8 cantonal matrix (208 unique combinations), effective-date boundary tests, safety escalation tests, bilingual semantic review, 30/60-second timing and privacy approval. These are not yet satisfied.

Qualified clinical sign-off is not a blanket prerequisite for source-supported fictional demo functionality. Demo-only status/labels, exact provenance, uncertainty, adapter and confirmation safeguards remain mandatory; the qualified approval gate is retained for future real-world use.
