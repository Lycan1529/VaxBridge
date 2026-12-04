# Acceptance criteria and traceability

Challenge scoring: accuracy/sourcing 40%, safety/feasibility 30%, pharmacist usability 20%, creativity 10%. These are evaluation priorities, not proof that the app is medically validated. Case IDs refer to [SAFETY_TEST_MATRIX.md](SAFETY_TEST_MATRIX.md).

| ID | Requirement | Observable pass | Cases |
|---|---|---|---|
| AC01 | Counter assistant | Enter fictional age, canton, relevant health factors and history; asks an input only when it changes the answer; displays independent clinical, permission and coverage fields with why/next check. Editing a relevant fact recalculates and clears stale answers. | C01–C04, J01–J05, F01–F04 |
| AC02 | Vaccine coverage and explicit rules | Categories verified against frozen pack: influenza, COVID-19, FSME/TBE, shingles, DTP ± polio, pneumococcal, meningococcal and RSV. Each has signed representative positive, negative, boundary and unknown cases when applicable; any not-applicable branch is documented. Disabling or changing the LLM cannot change the structured decision. | V01–V08, R01–R04 |
| AC03 | Calculation view | At least two source-verified vaccines expose recorded anchor dates, which doses counted, applicable rule and version, interval arithmetic and resulting date. The displayed steps match the engine, including boundary and invalid-date behavior. | C01–C04, R02–R03 |
| AC04 | Cantonal permission | All expected canton/category keys accounted for, with conditions, provenance and effective applicability. Distinguish permission, conditional/follow-up-only, prohibited where sourced, and unknown/not listed. Canton refers to the pharmacy location. | J01–J05 |
| AC05 | Insurance | Separately evaluated against service date and conditions. “Order required,” “not covered under tested rule” and “unknown” stay distinct. No 2027 reform displayed as already in effect for 2026 service. | F01–F04 |
| AC06 | Evidence and uncertainty | Each material decision field has exact passage, page/section, source title, version/date and link where allowed. When no defensible answer, name missing information/authority and suppress the unsafe field even if other fields are known. | E01–E03, J04, S01–S04 |
| AC07 | Patient explainer | Short neutral explanation agrees with approved structured facts, includes uncertainty and the pharmacist's role, no diagnosis, no brand recommendation or promise. | L01–L03, S02 |
| AC08 | Booklet reader | Approved fictional file can be uploaded; show candidate vaccine/date, missing and uncertain fields, possible duplicates and editable confirmation. Only confirmed valid facts drive the statuses: up to date, booster due, catch-up needed, information missing (where source supports a result). | B01–B07 |
| AC09 | German/French equivalence | Identical rule IDs, statuses, actual date values, next check and evidence for equivalent inputs. UI dates and wording can localize; the advice and uncertainty cannot change. | L01–L03 |
| AC10 | No persistence or unauthorized egress | No case details or images in browser/device persistence, telemetry, logs, backend storage or unapproved services. Reset/new patient clears display, evidence view and prior upload, including after a slow response. | P01–P04 |
| AC11 | Speed and usability | Time from starting the case to a readable, sourced result; target under 30s, never past 60s. Human interaction and machine times reported separately. A timeout returns a safe review state, not a stale answer. | T01–T03 |
| AC12 | Safe demo and limits | Live fictional case demonstrates all three modules, including one no-answer outcome, separate dates, evidence and reviewer confirmation. Report unsupported paths and no production readiness claim. | [Demo checklist](DEMO_READINESS_CHECKLIST.md) |

## Expected-result sign-off

For each case, record expected **clinical | canton | coverage | further question/next action**, plus citation locator for each determinate field. Also note the approved fixture ID and evidence snapshot. A coverage row without a signed expected value stays **PENDING SOURCE VERIFICATION**, even if the observed result looks plausible. Where a safety property itself is the expected outcome (e.g. no answer without sufficient evidence), test it now; keep any clinical expected output separate and pending.
