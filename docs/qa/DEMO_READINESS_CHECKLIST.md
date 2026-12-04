# Demo readiness and handoff

**Proposed timing relative to submission:** First executable build → run P0 smoke. At least 90 minutes before handoff → freeze the candidate if possible, run full P0 and mandatory paths. Final 30 minutes → rerun critical path on demo hardware and freeze changes except stop-ship fixes. Confirm organizer cutoff separately; these are QA targets.

## Before rehearsing
- [ ] Team Lead identifies exact build/commit, demo URL/environment and ruleset versions.
- [ ] Source owner signs independently derived expectations for the rehearsal cases, including as-of dates and evidence. Confirm the kickoff vaccine list and test every mandatory category or mark it unverified.
- [ ] Confirm which fictional material may be demonstrated and which services may process it. No real data. Nothing persisted or publicly republished from the restricted pack.
- [ ] Record all P0/P1 issues and whether affected features were verified disabled. Don't use verified-looking copy for unsupported decisions.

## Live run: 3–4 minutes
1. **Counter:** Use a source-verified fictional case. Start timer at first input. Show only relevant follow-up questions and the three distinct decision fields, as-of dates, why and exact evidence. Open the calculation for one verified example; have the second verified example queued.
2. **Uncertainty:** Remove a decisive input or switch to an independently validated conflicting-source case. Show a clear “cannot determine,” the exact missing information and where to check. No action inferred.
3. **Booklet:** Upload a permitted fictional sample with at least one uncertain field. Show the extracted candidate; clarify that it did not update the decision until a pharmacist verified it. Demonstrate one confirmation/correction and recomputation.
4. **Patient:** Switch German ↔ French; show same decision/citations with different wording, and a neutral explanation. Reset at the end; show no prior case carried over.
5. If the source link or model is down, use evidence from the authorized snapshot or the honest manual-review fallback. Label screenshots or a prerecorded sequence as backup, never live success.

## Decision
- **GO, full scope:** No open P0; mandatory paths and both languages pass; two calculations verified; no run over 60 seconds; no unapproved data flows. Report coverage totals and observed timings, not a blanket clinical claim.
- **DEGRADED DEMO:** Unsafe/unsupported paths proven disabled; show only verified paths, say explicitly what is missing, and do not claim challenge completeness. Team Lead owns presentation tradeoffs.
- **NO-GO for decision outputs:** Any unresolved P0, unverified isolation, wrong-date insurance, false authority, unreviewed OCR feeding answers, unverified evidence for displayed decisions, or privacy uncertainty. Demonstrate UI and manual-review state without decision claims instead.
- **Release boundary:** Hackathon checks are not approval for real patients. Real use would need independent clinical/cantonal validation, privacy/security review and governance for rule changes and monitoring.

## Send Fenrir for the independent pass
A read-only repo URL and exact commit plus a reachable build or launch instructions; approved fictional fixture IDs and expected passage locators; source/billing snapshot versions and default dates; supported demo branches/locales and any known limitations. No real patient data or restricted files in chat. QA returns tests run, failures by severity, and a clear go/no-go; no merge or deployment.
