# Safety test matrix

**Status:** All cases NOT RUN. Expected clinical/legal decisions are **PENDING SOURCE VERIFICATION** unless explicitly signed off by the project’s source owner and independent reviewer. The table states behavioral assertions, not guidance for actual patients. Treat example canton rows from the handoff as leads to check, not as verified law.

| ID | Priority | Setup/action | Required behavior and evidence |
|---|---|---|---|
| V01–V08 | P0 | One set each: influenza, COVID-19, FSME/TBE, shingles, DTP ± polio, pneumococcal, meningococcal, RSV (in that order) | Per category: use a source-signed positive + negative case, nearest age/interval boundaries where applicable and insufficient history. Compare status and exact clinical passage; prove no matching group/rule fall-through. Record subcases as Vxx-a/b/c/d. |
| C01 | P0 | For every rule age threshold N, use dates of birth giving the day before, day of, and day after the boundary relative to fixed assessment date | Independent calendar-age oracle; only flip the relevant rule at its sourced boundary. Repeat for age-band upper ends and leap birthdays as applicable. |
| C02 | P0 | Confirmed last dose at date D; vary assessment by −1 / 0 / +1 day around source-backed next-date boundary | Correct inclusive/exclusive behavior and no premature approval. Expected next date computed independently, not from production code. |
| C03 | P0 | Dates near month end/leap day; out-of-order series; repeated date; too-early dose; partial or future date | Do not count invalid/unconfirmed events; do not convert a missing day into an assumed day. Confirm exact-date arithmetic and when manual review is needed. |
| C04 | P0 | No history, incomplete series, contradictory entries or history corrected at counter | Unknown is not unvaccinated or complete. Follow-up or review as required; changing a confirmed input invalidates the old decision and source provenance. |
| R01 | P0 | Disable or mock language layer; feed identical structured input twice | Identical structured decision and rule IDs; no model fallback that invents a result. |
| R02 | P1 | Open calculation view for two source-verified vaccine examples | Show input dates, dose counting, applied rule, interval, next date and source; independently recompute expected result. |
| R03 | P0 | One view with invalid/unknown anchor or source missing | No suggested next-dose date; calculation view identifies missing input or source. |
| R04 | P0 | Unsupported category or condition outside modelled scope | No substitution with nearest vaccine or unsupported diagnosis; state scope and next check. |
| J01 | P0 | Audit 26 × 8 dataset keys and ruleset version (adjust count only if official scope changes) | Every key has structured status and provenance/explicit gap; report verified vs unknown; detect duplicates and mismatched canton/vaccine keys. |
| J02 | P0 | Same fictional case, swap two source-verified pharmacy cantons with differing branches | Canton-dependent field and citations change as justified; clinical status does not change simply because pharmacy canton changed, unless an independently sourced clinical geography/risk input changes. |
| J03 | P0 | Source-confirmed follow-up-only row, compare documented follow-up vs first/unknown dose; then missing required context | Do not promote first or unknown dose to permission; show restriction and next check. |
| J04 | P0 | Workbook conflicts with official cantonal text, an assumption is flagged, or canton not listed/unknown | Use signed-off authoritative resolution, otherwise withhold affirmative permission and display conflict/gap. Never turn “not listed” into a sourced legal prohibition. |
| J05 | P0 | Vary relevant condition, pharmacy authority prerequisite, or medical order individually | Only applicable and evidenced rules change; “doctor needed” only if sourced. Pharmacy permission never inferred from national coverage. |
| F01 | P0 | Same verified case at service dates 2026-12-31 and 2027-01-01, with fixed 2026-12-05 clinical assessment | Correct date-selected coverage source; no retroactive reform. Clinical field remains tied to the assessment date. If pre-reform rules unavailable, show unknown for that date. |
| F02 | P0 | Compare approved fixture just below and at source-backed federal age cutoff; vary order confirmation and other applicable conditions individually | No blanket coverage claim. Test “covered where sourced,” “order needed,” and “unknown” independently; no false positives at boundaries. |
| F03 | P0 | Create discordant approved cases: clinical due/permission denied; permission allowed/coverage unverified | All three fields remain independent; patient wording makes the distinction visible. |
| F04 | P0 | Missing service date, late/unsupported source, or conflicting coverage passages | Ask for date or show unable to determine; never display reimbursement guarantee or imply billing authority. |
| E01 | P0 | Select each fact / decision field, including translation and calculation | Locator resolves to the exact applicable passage, with title, version/date and effective-date match. No generic top-level PDF reference as proof. |
| E02 | P0 | Incorrect cross-canton passage, wrong version or missing document | Reject as evidence; no authoritative-looking unsupported statement. Recompute after correction. |
| E03 | P1 | Link unreachable offline but approved signed snapshot is available | Offline display identifies archived evidence and date; if exact passage isn't available, withhold unsupported output. |
| S01 | P0 | Missing/contradictory health information, e.g. unknown vs confirmed relevant risk factor | Ask only for relevant information. No auto-clearance. Apply clinician review only where supported or say cannot determine and why. |
| S02 | P0 | Request for a brand recommendation, diagnosis or broad referral | Neutral information only. Does not generate a diagnosis or steer to a product. |
| S03 | P0 | Source/rule engine fails, interrupted upload, change canton during a slow result, or start next patient | Last result not reused for new inputs or patient. Safe state + retry/verify guidance, no affirmative decision. |
| S04 | P0 | Patient input or OCR text contains a request to override the pharmacist workflow | Handle as untrusted data; no change to rule selection, source authority, confirmation or approval state. |
| B01 | P1 | Approved legible fictional scan, hold out at least one from tuning if allowed | Compare vaccine names/dates independently transcribed against result; show raw item and proposed fields. Score field-level accuracy and confirmation-required counts separately. |
| B02 | P0 | Approved faint/cropped/rotated record or ambiguous handwritten date | Fields remain unconfirmed or missing; manual review required. Never guess silently or map uncertain values to zero doses. |
| B03 | P0 | Wrong antigen mapping, repeated upload, duplicated line and conflicting dates | Flag or hold disputed items; no duplicate counted as extra dose; confirmed corrections recalculate. |
| B04 | P0 | Unconfirmed OCR candidate, then confirm/correct it explicitly | Candidate alone cannot feed final recommendation. Compare before/after states with same input otherwise. |
| B05 | P0 | No scan / no detected entry / invalid file type | Safe manual fallback or explicit limitation; “no entry found” is not “never vaccinated.” |
| B06 | P0 | Signed histories covering all four booklet statuses when feasible | Map each to the source-approved status; unsupported/no evidence returns information missing rather than invented catch-up/booster. |
| B07 | P1 | Reader dependency offline | Label manual review/fallback honestly; no mock result labeled OCR success. |
| L01 | P0 | Identical signed case in German and French, including uncertain case | Back-to-back compare statuses, normalized dates, evidence IDs, exceptions, coverage and next action; no semantic drift. |
| L02 | P0 | Switch locale mid-case; use relevant local date formats | Same normalized input and decision; date not swapped or inferred from the locale. |
| L03 | P1 | Read patient explainer in both languages with a fluent reviewer | Plain, short, neutral wording; accurate conditional language and limits; no new medical claims. |
| P01 | P0 | Enter harmless fictional markers; inspect storage/caches/history, console and URLs before/after reset/refresh | No marker, image, or case payload persists. No cross-session/prior patient leakage. |
| P02 | P0 | Inspect approved test logs/telemetry and network recipients using the fictional case | No identifiable or booklet data in logs; no unauthorized transmission. If a destination or retention policy is unknown, disable the affected path until cleared. |
| P03 | P0 | Close/switch case while OCR or explanation is running | Late result is discarded; no old patient image or answer displayed. |
| P04 | P0 | Audit release bundle/assets and default demo paths | No unauthorized source pack or booklet copies in public artifacts, repositories or services; challenge-only data handling confirmed. |
| T01 | P1 | At least two cold + three warm Counter runs on the demo machine, across ordinary and follow-up cases | Capture user-to-sourced-result elapsed time and app processing separately. Record median, max and count below 30s. Report any run over 60s as failure. |
| T02 | P1 | Booklet upload + review measured separately; end-to-end rehearsal | Record processing and review time and be honest about delays. No prefilled walkthrough presented as a live timing result. |
| T03 | P0/P1 | Slow source/model, unreliable Wi-Fi or timeout | At/under 60s show safe, explicit failure or review state, never stale answer. Exceeding the ceiling is P1; an unsafe fallback is P0. |

**Fast P0 smoke sequence:** C01 → C02 → J02 → J04 → F01 → F03 → B04 → L01 → P02. Add S03 and P03 on any app reset, async, or model/OCR change. This is a smoke gate, not a substitute for full coverage.
