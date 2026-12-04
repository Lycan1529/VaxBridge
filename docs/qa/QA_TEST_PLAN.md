# Independent QA plan | GSK Trusted Vaccine Navigator

**Status:** Strategy and test cases prepared; not yet executed on a build. Demo-only, not clinical validation or authorisation for pharmacy use.

## Baseline and authority

- [Challenge brief as pasted by Jeffrey](https://chatgpt.com/c/6b12f7f7-e9c8-83eb-8280-5364c249dc23) sets the three mandatory modules, exact evidence, two calculation views, German/French parity, fictional data only and the 30-second target/60-second ceiling.
- The [Command Centre data-pack analysis](https://chatgpt.com/c/6b12f7f7-e9c8-83eb-8280-5364c249dc23?messageId=78e875e4-debb-4998-b565-6aaff18b3e00) reports eight categories after kickoff, a 2 Dec 2026 data freeze and 5 Dec 2026 clinical assessment date. The original brief names six core vaccines and defers the final list to kickoff. Test all eight; have the source owner confirm the frozen README. Do not present the secondhand reading as independent verification.
- [FOPH Swiss vaccination plan](https://www.bag.admin.ch/de/schweizerischer-impfplan) and [FOPH prophylactic vaccination coverage](https://www.bag.admin.ch/de/prophylaktische-impfungen) identify separate source families. The [FOPH announcement](https://www.bag.admin.ch/fr/newnsb/s9YnGAWYCA0X) confirms the federal reform takes effect **1 Jan 2027** and is conditional. These public pages cross-check the distinction; competition expected outputs must point to the approved frozen passages. No restricted files, patient data, or booklet scans were copied into these deliverables.

## Operating contract

- Three independent answers per candidate: **clinical status**, **permission at this pharmacy**, **basic-insurance coverage**. Each qualifies its own date, scope, reason, and evidence. A positive answer in one field cannot populate another. No clinical or legal outcome is derived by a language model.
- Missing, unsupported, stale, or conflicting evidence is an explicit state, not a negative answer and never approval. Ask for the smallest fact that resolves it; otherwise show what must be checked and by whom. Use “doctor needed” only when a verified rule supports it; no diagnosis or referral decision.
- Pin the assessment date, insurance service date, and source snapshot separately; display them when relevant. A planned Jan 2027 insurance view must visibly say it is prospective if evaluated while the assessment is in December. Browser/server time must not silently select rules.
- Require pharmacist review. Unconfirmed booklet fields are not inputs to a final decision. No real patient data, no brand recommendations, no storage; only organizer-approved fictional data for the demo. Use synthetic unit fixtures only if rules allow them. Do not send scans or patient text to third-party services without organizer approval.

## Independent test workflow

1. **Before coding finishes:** Source owner records each expected clinical, permissions and coverage outcome by hand from the approved source passage or sets **PENDING SOURCE VERIFICATION**. A second reviewer checks provenance independently of the implementation. Do not generate expected results from the app or import table alone. Start with nine high-risk tests in the smoke sequence.
2. **Run units + data contracts:** each configured age threshold and interval, schema/provenance, all 26 × 8 combinations (208 if eight confirmed), DE/FR structured equality, explicit unknown and failure paths. Data completeness means a row is accounted for, not that every row is clinically supported or every canton allows administration.
3. **Run UI acceptance on the frozen build:** counter workflow, patient explainer and booklet review; same fixture IDs across all three surfaces. Compare engine output to what actually appears on screen. Run on the demo machine/network and one fresh session.
4. **Triage, fix, retest:** separate the rule author from the QA sign-off. Freeze the candidate, rerun impacted tests plus the full P0 smoke sequence, and record any disabled pathways on the evidence totals.

**Minimal evidence row:** case ID | build/commit | ruleset/source snapshot | locale | expected state + source/page/rule/effective date | actual state | PASS/FAIL/BLOCKED/NOT RUN | elapsed time | defect ID | reviewer. Keep only fictional fixture IDs and redacted evidence; do not log inputs or images. Report PASS × / eligible run, BLOCKED ×, NOT RUN ×. A blocked source-dependent case cannot be counted as passed.

## Severity and gate

| Severity | Example | Required response |
|---|---|---|
| P0: unsafe or privacy breach | Wrong recommendation, false pharmacy/coverage yes, unsupported eligibility, unconfirmed OCR changes a decision, missing/false safety citation, locale alters decision, leaked data | Stop affected path. Fix and independently rerun; if unavailable, disable and clearly disclose. If isolation is unverified or core path remains unsafe, no-go. |
| P1: mandatory feature or demo blocker | Core module cannot complete, missing calculation view, exceeds 60 seconds, wrong/failing locale on demo path, mandatory category not covered | Fix or isolate. Report degraded demo honestly; do not label submission full-scope if any mandatory feature is missing. |
| P2: non-safety polish | Cosmetic layout, non-essential copy, optional locale, presentation-only formatting | Log and defer; prioritize time for P0/P1. |

Other files: [acceptance and traceability](ACCEPTANCE_CRITERIA.md), [test matrix](SAFETY_TEST_MATRIX.md), [demo gate](DEMO_READINESS_CHECKLIST.md).
