# Requirements — Task 01
Status: foundation specification from the supplied user task; implementation approval is not competition clearance.

## Purpose
Support Swiss pharmacists with trusted, multilingual vaccination decisions. Target response under 30 seconds, hard maximum 60 seconds; performance remains unmeasured until a real engine exists.

## Mandatory product modules
| Module | Required behavior | Future acceptance criterion |
|---|---|---|
| Counter Assistant | Structured context, follow-up questions, deterministic results with citations | Incomplete or conflicting context produces explicit uncertainty and follow-up questions; each conclusion has verified evidence |
| Patient Explainer | Short neutral German/French explanations derived from validated outputs | Both languages refer to the same assessment ID, preserve uncertainty and cannot add medical claims |
| Vaccination Booklet Reader | Extract entries/dates from fictional images, mark uncertainty, pharmacist correction | Unconfirmed extraction never becomes confirmed vaccination history; corrected entries feed the shared engine |

Eight categories: influenza, COVID-19, FSME/TBE, herpes zoster, diphtheria/tetanus/pertussis boosters (± polio), pneumococcal, meningococcal, RSV.

Keep clinical recommendation, applicable category, cantonal administration permission, medical-order/doctor requirement, federal insurance coverage and safety independently visible. Official documents prevail over summaries and model-generated content.

## Priorities
Accuracy and sourcing 40%; safety and feasibility 30%; pharmacist usability 20%; creativity 10%. Prioritize traceability and safe uncertainty before visual novelty.

## Foundation acceptance
Private repository and access inspected; kit preserved; selected stack documented; required directories and twelve versioned contracts present; local validation and CI configured; no invented clinical rules, restricted files, patient processing or external AI calls. Modules may remain explicit placeholders.

## Dates and completeness
Data freeze 2026-12-02; vaccination assessment reference 2026-12-05; federal reform effective 2027-01-01. D02 must not establish current coverage before its effective date.
The supplied instructions end mid-sentence at “Ensure the contracts support identical underlying” in section 10. Unseen requirements cannot be claimed complete; request the remainder. No completed business strategy kit or competition rulebook was available.
