# Frontend, booklet reader and engine integration (feature/frontend)
Owner: frontend (Claude). Backend (rules registry, ingestion, schemas) is owned by Codex; this branch does not edit Codex's files.
Kept in this separate file so it never conflicts with README, DECISION_LOG, TASKS or TESTING on the backend branches.

## Run it
```sh
npm --prefix frontend ci
npm --prefix frontend run patient-info   # optional, needs internet: Infovac texts for the patient explainer (see below)
npm --prefix frontend run build
npx --prefix frontend vite preview --port 4173   # http://127.0.0.1:4173 – full app incl. photo reading, still 100 % on this device
```
`patient-info` fetches the disease and side-effect texts from Infovac onto this machine (plain page requests, nothing about a
patient is sent). Run it before `build`. Skipped, the explainer shows the Infovac and Swissmedicinfo links instead.

Without any server: open `frontend/dist/index.html` directly (works with Wi-Fi off). Everything works except photo reading,
because browsers block the OCR worker on `file://`; the app says so and manual entry stays available.
Checks: `npm --prefix frontend test` (engine accuracy + frontend tests), `npm --prefix frontend run build`.

## P0 safety correction (04.12.2026) — supersedes the verdict behaviour described below
Follows Codex's independent review (PR #4) and the team lead's P0 instruction. Optional features are paused.

**Assessment boundary.** Every assessment on screen now comes from the shared v1 adapter `integration/js-v1-adapter.mjs` (copied unchanged from PR #4, SHA-256 `01f2cbd1…0e01`). Only `frontend/src/integration/v1.ts` hands the native engine to it; a source test fails if any other file calls the engine's `counter`/`booklet`. The booklet tab no longer shows native statuses. Because no rule has qualified approval and v1 requires verified provenance for any definite status, **every vaccine shows "unknown – no decision"**, with the six separate outputs (clinical, cantonal permission, medical order, doctor required, insurance, safety), their reasons and what is missing. Decided with the user: adapter only, no reviewer draft panel.

**Engine fixes (engine/src/engine.js).**
| Finding | Now |
|---|---|
| Missing pregnancy / immunodeficiency assumed "no" | Asked (`PREGNANT`, `IMMUNODEFICIENT`); `assumptions` is always empty |
| Unconfirmed records counted | A dose counts only if the pharmacist confirmed it (`review: 'confirmed'`), it is documented (stamp/signature), legible, fully dated and not in the future. Any other entry leaves the vaccines it may concern `UNRESOLVED` (an unreadable or unrecognised entry: all of them) until the pharmacist confirms, corrects or rejects it. A missing documentation mark is unknown, not a stamp |
| Future dates counted | `ENTRY_DATE_FUTURE` → unresolved |
| Invalid dates rolled over / year made 1 January | `parseDate` throws `RangeError` for 31 February and for year-only; partial dates stay partial |
| Unverified / conflicting evidence actionable | Approval gate: the rule result is kept as `draft`; the shown `verdict` is NEED_INFO unless every source used has a complete approval record (`rules.approvals`, empty today), no source conflict and no unverified cantonal entry |
| Medical order / doctor required / safety combined | Separate v1-shaped `clinical`, `cantonal_permission`, `medical_order`, `doctor_required`, `insurance`, `safety` (SafetyDecision) and `trace` (CalculationTrace) per vaccine, all `unknown`. Safety screening (contraindications) is not implemented and says so. No EvidenceCitation is emitted: the source list has no document/effective dates and none are invented |
| Booklet without birth date ignored silently | History stays unresolved (`HISTORY_NEEDS_BIRTH_DATE`) |

**Patient information mapping (v1.ts).** Age from the age field, or computed from a full birth date (partial → unknown, never completed). Pregnancy, immunodeficiency, risk factors: unknown until answered ("none known" is an explicit button). History status: `known` only when every booklet line is reviewed; "no booklet" → `missing`. Each booklet line → one VaccinationEvent per category; `pharmacist_confirmed` only after the pharmacist pressed Confirm (a stamp is not a confirmation); partial dates unknown; unreadable/unrecognised → unknown category; "does not count" lines are kept in the record but are not history; corrected lines have origin `pharmacist_correction`.

**Booklet traceability (towards the Missing Chapter sidecar, not yet agreed).** Each line keeps its original reading, its photo page and position, every correction (before → after, initials, time) and the review (initials, time). Confirm / Correct / Does not count need the reviewer's initials (memory only). Photo rows no longer claim "no stamp": OCR cannot see a stamp, so the mark is left unknown. The v1 extraction record (adapter `adaptExtraction`) is shown; it keeps every candidate unconfirmed, confirmation is the separate step.

**Evidence.** `node engine/tests/run.js` 1021/1021 (old checks now test the `draft`; new safety-gate group 289 checks; i18n coverage of all new codes). Changed expected answers, each needing qualified confirmation: B2/B3 dT → CATCH_UP (undocumented tetanus doses no longer count) and B2 visit dT → doctor (medical order for catch-up). Vitest 65/65. Codex `tests/alignment/runtime-acceptance.cjs`: 11/11 fixed. Codex `tests/alignment/react-adapter-e2e.cjs`: status fixed (0 direct native calls, 2 adapter calls, only NEED_INFO rendered). Codex `native-probes.cjs` now stops at the invalid-date probe, because that date is rejected (the probe reproduces the old defect).

**Still open.** Qualified approval of rules and sources (none); document/effective dates per source for v1 provenance; contraindication screening; Missing Chapter sidecar agreement with Codex; the explainer now shows only disease information (no decision to explain).

## Coverage of the case brief
| Requirement | How it is met | Evidence |
|---|---|---|
| Counter assistant: situation in, follow-up questions, answer due / which vaccine / pharmacy or doctor / why | Age + canton + vaccines (form or quick entry "55, Grippe + Zoster, NE"), safety check, engine questions only when they change the answer, per-vaccine verdict with four sourced layers | App tests "asks instead of guessing", "gives the engine verdicts"; engine counter checks 35/35 |
| Part A patient explainer, plain, neutral | Same result restated in plain DE/FR/EN/IT, only when no question is open; printable. Per vaccine: the disease and its known side effects **word for word from Infovac** (DE/FR/IT pages, last-updated date, retrieval date, link), plus the Swissmedicinfo link for the product leaflet. English: Infovac has no English pages → links only, no text of ours | App tests: closed while questions are open; verbatim text + source line + language switch; English = links only; no fetched text = links only |
| Part B booklet reader: photo → list → status per vaccine | Photo read on the device (local OCR) → candidate rows → pharmacist review → status per vaccine (up to date / booster due / catch-up / information missing / series in progress / done / not routine) with "Show calculation" | Extraction tests 15/15, photo review test; engine booklet checks 50/50 |
| 6 core vaccines (+ meningococcal, RSV from the GSK slides) | All 8 in engine, UI and cantonal table | engine/tests/run.js |
| Sources for every answer: passage, document, version, date | Every layer, note and calculation step has chips → document title, version, section, page, exact original quote, link; cantonal rows show source, date and row | App test "opens a citation" |
| "I don't know" / where to check | Open questions instead of guesses; "no safe answer" state on engine error; booklet rows blocked until reviewed; notes when the cantonal basis is weaker (pharmaSuisse only, older or general cantonal text) with the cantonal source to check | Engine checks CANTON_*; app tests |
| Show calculation for ≥ 2 vaccines | dT/dTpa, TBE, shingles, COVID interval, MenB | Engine calc steps, booklet screen |
| Explicit rules, not a language model | All decisions in engine/src/engine.js + engine/data; OCR only transcribes; quick entry is keyword matching | Integration module is the only engine caller |
| Conflicting cantonal texts | Cantonal text prevails over pharmaSuisse (NE pneumococcal / meningococcal) and is flagged; rebuild from 02_Cantonal_table.xlsx is identical to engine/data/cantons.json (208 rows) | Engine checks; rebuild 2026-12-04 |
| Speed ≤ 30 s | Verdict renders < 100 ms after the last click; quick entry + one answer ≈ 3 taps | Headless timing 84–109 ms |
| Same answer in DE and FR (EN, IT bonus) | Engine returns language-free codes; language switch never recalculates | App test "same decisions in German, French and English" |
| Neutral, no brands | Answers name diseases and vaccine types only; brands appear only where read from the booklet | Review of engine i18n |
| No diagnosis | Only "a doctor is needed for this case" with the reason from D03 | Engine reason codes |
| Privacy | Memory only; "New patient" wipes; no storage, network, analytics, CDN; OCR data not cached | Privacy source scan; e2e: 0 requests, empty storage and IndexedDB |
| Live jury test: change one fact / switch language | Changed cards and rows are highlighted; language switch marks nothing | App test "highlights exactly what changed" |

## Live demo script — honest version (about 3 minutes, after the P0 safety correction)
**Before going on stage:** run from `feature/frontend` (main does not contain this app). `npm ci --prefix frontend`, then `npm run patient-info --prefix frontend` (fetches the Infovac texts; without it the patient sheet shows links only), then `npm run build --prefix frontend && npx --prefix frontend vite preview`. Have the B5 photo on the laptop. Date stays 05.12.2026, canton ZH.

The app shows **no vaccination decision** for any vaccine, on purpose: no rule has been approved by a qualified reviewer yet. The demo shows that the tool asks instead of guessing, refuses to answer without approved sources, and makes the pharmacist check every booklet line. Dry-run on 04.12.2026 in Chromium: every step behaves as written. Do not say or show "covered", "self-pay" or "refer": the app no longer displays them.

| # | Do | The screen shows | Say |
|---|---|---|---|
| 1 | Quick entry `55, Grippe + Zoster, ZH` → Übernehmen | Two cards "Keine Entscheidung (offen)", six lines each "Unbekannt", list "Was fehlt": pregnancy, risk factors and immunodeficiency, booklet | "GSK's own example. A 55-year-old: the tool does not guess. It lists exactly what it needs to know." |
| 2 | Sicherheitscheck: Schwanger *Nein*, Immunschwäche *Nein*; Risikofaktoren *Keine bekannt* | "Was fehlt" shrinks; the lines stay "Unbekannt" | "Every answer is recorded as given. An unanswered question stays unknown. It is never treated as 'no'." |
| 3 | Switch to FR, then back to DE | Same cards, same statuses | "Same assessment in every language. Only the words change." |
| 4 | Tab Impfausweis → demo booklet B3 → type initials `AB` in "Prüfende Person" | 17 lines, all pending; banner "17 Einträge müssen geprüft werden, bevor sie als Impfung zählen" | "A transcribed booklet is only a draft. Nothing in it counts until the pharmacist checks it." |
| 5 | Line "1968 Tetanus lt. Pat" → Korrigieren → enter a date → Übernehmen → open "Herkunft" | Original reading kept, correction "1968 · Tetanus → … · Tetanus" with AB and time | "Every correction is traceable: what was read, what was changed, by whom, when. Nothing is overwritten." |
| 6 | The three "Covid Comirnaty" lines (no stamp) → *Zählt nicht*; confirm the rest → "Im Schalter-Assistenten verwenden" | Counter with "Impfausweis geladen"; age taken from the booklet's birth date (age field locked); flu and shingles still selected; "Was fehlt" now asks again for pregnancy and risk factors (new person record) | "Lines without proof are kept on record but do not count as vaccinations. A stamp alone is not a confirmation; only the pharmacist's click is." |
| 6b | Schwanger *Nein*, Immunschwäche *Nein*, Risikofaktoren *Keine bekannt* | "Was fehlt" is gone. The reasons left are "Regeln noch nicht von einer qualifizierten Fachperson freigegeben" and "Keine geprüfte Sicherheitsprüfung (Kontraindikationen) vorhanden" | "Everything is known now. What is missing is exactly what a machine must not supply: a qualified approval and a safety screen." |
| 7 | Tab Impfausweis → Leeres Formular → upload the B5 photo → "Foto lesen (auf dem Gerät)" | Rows read in about 5 s, all "Aus Foto gelesen", pending | "The photo is read on this laptop. Nothing leaves the device. Every row still needs the pharmacist: OCR is a typing aid, not a decision." |
| 8 | Tab Patienten-Info → FR → (Drucken) | "Pas encore de décision vaccinale", then per vaccine the disease and side effects word for word from Infovac, with page date and link | "For the patient: information in their language, quoted word for word from Infovac, with the source. No recommendation until there is a decision." |
| 9 | Neue Person | Everything cleared | "Nothing is stored. A new person starts empty." |

Closing line: "The rules engine computes every answer already. What stands between it and the pharmacist is the approval gate: as soon as a qualified reviewer signs off a rule and its sources, that answer can be shown. Nothing reaches the counter that nobody has checked."

Fallbacks: if the photo reading is slow, skip step 7. If the patient texts were not fetched, step 8 shows links only; say "texts are fetched from Infovac when the demo is built, because we may not redistribute them."

## Pitch notes (honest version)
**Message:** a vaccination assistant that is safe to be wrong in front of. It asks instead of guessing, shows its sources, refuses to answer without approval, and the pharmacist decides.

**Numbers you can say (all measured 04.12.2026):**
- Rules engine: 1021 of 1021 automated checks pass. That includes 289 safety checks: unknown stays unknown, unconfirmed entries never count, invalid dates are rejected, no answer without approval.
- 61 of 61 source quotes found word for word in the official documents (D01–D05). The cantonal table rebuilt from the xlsx is identical (208 rows).
- Independent review by our second agent (Codex): 11 of 11 safety findings fixed; the browser check shows 0 direct engine calls.
- Privacy: 0 network requests during use, nothing stored, works offline from a single file.
- Photo reading on 68 real booklet entries: the product is found for 87 %, but date and product are both right for only 24 %. On printed stickers (B5) 9 of 13 are fully right; on old handwriting (B4) 0 of 15.

**Do not claim:** that it gives vaccination advice today, that it is clinically validated, that the OCR reads handwriting, or that the 1021 checks prove medical correctness (they test the logic against our reading of the documents).

**Likely questions:**
- *"Why does it never give an answer?"* No rule has been approved by a qualified person yet, and the shared contract requires verified sources for any definite answer. The answer is computed. It is held back by design. Approval is one record per source (reviewer, role, date).
- *"What would it take to switch answers on?"* A qualified reviewer approves the rules and sources for a vaccine. Codex's adapter then lets those answers through. Everything else stays held back.
- *"Why not use an AI to read the booklet?"* Booklet photos are health data. The rules forbid unapproved external AI or OCR services, so the reading happens on the device. With approval, a vision model could read better, but every row would still need the pharmacist.
- *"What if the booklet is wrong or unreadable?"* The line stays open. The pharmacist confirms, corrects (traceable) or marks it "does not count". A year without a day stays a year, never 1 January.
- *"Same in German and French?"* Yes: the assessment is language-free codes. DE/FR/IT/EN only change the words. The medical meaning of our FR/IT wording still needs a native-speaker review.

## Decisions (proposed unless stated)
| Decision | Why |
|---|---|
| **Decided by the team (04.12.2026): the JavaScript engine in engine/ is the rules engine of the system** | It holds all rules, every quote is verified against D01–D05 (61/61), 512 accuracy checks pass, it runs offline in the browser. Other parts (Python tools, contracts, CI) should feed or check it, not repeat its rules |
| Frontend on the React/Vite foundation (approved by user) | Shared stack and review flow |
| Team engine kept in engine/ as the single decision source; frontend loads it unchanged from source | One source of truth; no decision logic in components |
| UI consumes the engine's native output, not schemas/v1 | Mapping is regulatory interpretation → backend owner (see PR #3 comment) |
| Local OCR (Tesseract, deu+fra) instead of a vision model | Nothing leaves the device; no external AI approval needed; every result needs pharmacist review |
| Photo rows default to "uncertain" and "no stamp" | A stamp cannot be verified from OCR text; conservative default, the pharmacist sets it when correcting |
| Patient texts are Infovac's own words, fetched at build time (`npm run patient-info`) and not committed | Nothing medical is written, summarised or translated by us. Infovac's legal notice: "Jede Vervielfältigung, Verbreitung oder kommerzielle Nutzung bedarf der vorgängigen Zustimmung des jeweiligen Rechteinhabers" → the text lives only on the machine that builds the demo; ask Infovac before publishing it. The script checks every paragraph occurs verbatim on the live page |
| Swissmedicinfo: link only | Script-only web app, per-brand texts of the manufacturers, own terms of use; the explainer works per vaccine, not per brand |
| Photo reading: split a two-page spread into pages, grey + contrast stretch, enlarge; skip headings/table headers/expiry dates; pair a sticker's brand with the dated line on the same row (by position), only if that line names nothing or part of the same vaccine; read birth date from its label, distrust dose dates before it | Measured on B1–B5: reading a spread whole mixes both pages; pairing by "next line" attached a dose date from the row below (Pneumovax got Shingrix's date) — pairing by row position does not |
| Product names that differ only in capitals stay different (DTPa child dose ≠ dTpa adult dose) | Found while measuring: "DTPa-IPV-Hib-HBV" was read as adult dTpa-IPV |
| Cantonal source-quality notes (older / general text, pharmaSuisse only) | Brief requires handling conflicting texts and saying where to check |

## Test evidence (2026-12-04, Node 22, headless Chromium)
| Check | Result |
|---|---|
| `node engine/tests/run.js` | 422/422 (booklets 50, counter 35, guardrails 337) |
| `vitest` | 46/46 (app flows, quick entry 14, extraction 15, privacy scan) |
| `vite build` (strict TS) | Pass |
| axe-core 4, WCAG 2 A/AA, 5 screens | 0 violations |
| OCR, synthetic booklet image (6 rows), served locally | 7 lines read in 1.3 s; 5 of 5 product names and 5 correct dates found; the faded "?.06.2013" was misread by OCR as "07.06.2013" (row stays blocked: no product), header line produced a no-date row (deletable) → shows why every photo row must be reviewed |
| OCR on the 12 photos of booklets B1–B5 (`npm run ocr-bench`, real app in Chromium, served locally) | Compared with the hand transcription in engine/tests/fixtures/booklets.json (68 entries): product name found for 93 %, date read for 25 % (handwritten dates are the weak point), date + product right on the same row for 22 % (B5 printed stickers: 9 of 13; B4 old handwriting: 0 of 15). 64 candidate rows, 11 of them match nothing. 5.3 s per photo, 0 external requests. Before the page split / row pairing: 0 % right on one row, 77 junk rows |
| Every source quote against the official PDFs (`python3 engine/scripts/check_quotes.py <folder with D01–D05>`, run 04.12.2026 on the data-pack copies) | 61/61 quotes found word for word on the cited page (D01 16, D02 29, D03 11, D05 5). D04 (pharmaSuisse) is not quoted by any rule; cantonal answers cite the cantonal table T01 row instead |
| Source list in engine/data/rules.json against 04_Sources_metadata.xlsx | Title, publisher, version/date and URL agree for D01–D05 and T01; all retrieved 02.12.2026 (data freeze) |
| file:// with all network blocked | Full journey OK except OCR (clear notice); 0 requests, 0 errors |

Not yet tested: a screen reader, the presentation device.

## Open items
- OCR is an assistant, not a reader: on real handwriting most dates must still be typed by the pharmacist. For the live demo use the B1–B5 demo booklets (instant) and show one photo of B5 (stickers) to demonstrate the review step.
- Patient-explainer texts on disease and side effects need reviewed sources.
