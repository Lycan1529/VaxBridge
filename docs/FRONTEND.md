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

### Two files kept on each computer, not in GitHub
Both are listed in `.gitignore` on purpose. After a fresh download or clone, copy them from your previous folder or create them again.

| File | What it does | Why it is not in GitHub | How to create it |
|---|---|---|---|
| `frontend/.env.local` | Local settings: switches on the booklet cross-check and patient questions (`CLAUDE_VERIFY=on`); may hold an API key or a model choice | It can hold credentials. Anything committed is visible to everyone with repo access and stays in the history even after deletion; the team rule is "no credentials or API keys committed to GitHub". Turning the AI features on is also a per-computer choice | `echo CLAUDE_VERIFY=on > frontend/.env.local` (uses the `ant auth login` sign-in; never paste a key into chat or GitHub) |
| `frontend/src/features/explainer/patient-info.generated.json` | Infovac's disease and side-effect texts (DE/FR/IT) shown in the patient explainer | The texts are Infovac's (University of Geneva) word for word. Their legal notice requires the rights holder's consent for reproduction or distribution, and a shared repo counts as distribution. Without the file the explainer shows links only | `npm --prefix frontend run patient-info` (needs internet and Python 3), before `build` |

Without any server: open `frontend/dist/index.html` directly (works with Wi-Fi off). Everything works except photo reading,
because browsers block the OCR worker on `file://`; the app says so and manual entry stays available.
Checks: `npm --prefix frontend test` (engine accuracy + frontend tests), `npm --prefix frontend run build`.

## Prototype answers with GSK authorisation (05.12.2026), which supersedes "every vaccine shows unknown" below
**What was authorised (as reported by the user, not by a signed document in this repo).** On 05.12.2026 the team sent the rule file (`engine/data/rules.json`, rule set 0.1.0) to the GSK representatives of the challenge. They called back to say the team may use it to **test the prototype** and **display it as approved**. This is recorded in `rules.json` under `prototypeAuthorisation`: scope `prototype_testing`, organisation GSK, date 2026-12-05, rule set 0.1.0, and the basis in words. No individual name is recorded because none was given; add the representative's name there if GSK agrees. **Prototype testing only. Not for patient care and not for public release.** The team lead still needs to confirm this on issue #7.

**How the gate works (engine/src/engine.js).** The engine treats the authorisation as approval only when all of these hold:
- the request says `mode: 'prototype'`;
- scope is `prototype_testing`;
- the rule-set version matches the engine's data (0.1.0);
- organisation and authoriser are filled in;
- the date is a full date on or before the assessment date.

Any other case (no mode, wrong version, other scope, blank names, a later date) behaves as before: everything stays "not approved". The authorisation removes only the "rules not approved" block. These still hold an answer back:
- open safety questions (pregnancy, immunodeficiency, risk factors);
- unconfirmed or partial booklet entries;
- source conflicts;
- unverified cantonal entries;
- missing evidence;
- an age that conflicts with the birth date.

Per-citation `rules.approvals` are still ignored, so forged records do nothing.

**What the screen shows.** Each vaccine card shows:
- the verdict (vaccinate today, covered or self-pay; refer to a doctor; not recommended; not due; information missing);
- the reason;
- the four sourced layers (recommended, covered, canton, doctor) with their citation chips;
- the history calculation;
- at the bottom, "Für Prototyp-Tests freigegeben von GSK · 05.12.2026", which opens the basis text.

The header carries a PROTOTYP badge, and the footer says the tool is not for patient care. The printed patient sheet carries its own prototype label. The engine output always has `clinical_approval: "not_approved"` (team-lead demo scope, e9a4caa). The patient sheet shows the plain verdict per vaccine, but only once no question is open.

**Boundary change (needs Codex / team lead).** Codex's v1 adapter (`integration/js-v1-adapter.mjs`, byte-identical) cannot show answers by design, so the answers come from one direct native call in `frontend/src/integration/v1.ts` (`prototypeAssess`, always with `mode: 'prototype'`). It is still the only module that calls the engine (source test). Codex's RT10 "0 direct native calls" will therefore report one call.

**Evidence (05.12.2026).**
- `node engine/tests/run.js` passes 1039/1039. This includes:
  - the prototype-gate checks: every invalid authorisation stays closed; questions, pending booklet lines and forged approvals still block;
  - a use-case regression set.
- Vitest passes 74/74, and the build passes.
- Browser tour on an iPad landscape view with touch:
  - the GSK example takes 6 taps plus typing "55";
  - booklet B3 handed to the counter gives flu covered, shingles not due, dT information missing (year-only 1968 entry) and TBE covered;
  - "Neue Person" clears everything;
  - 0 external requests, 0 console errors, nothing stored.

**Booklet camera (05.12.2026).** In the Impfausweis tab, a large "Impfausweis fotografieren" button opens the tablet's rear camera (`<input capture="environment">`, works on iPad Safari even when the app is served over plain http from the laptop, unlike a live camera view, which needs https). Reading starts as soon as the picture is taken, on the device. The button then reads "Nächste Seite fotografieren", and each page adds its rows. Every row stays pending until the pharmacist confirms it. On iOS, a photo taken this way is not saved to the camera roll. Browser test with the two B5 photos on an iPad view: first page read in about 15 s, 13 rows after two pages (11 with a date), 0 external requests, nothing stored. The "Foto des Impfausweises" file field stays for laptops.

**Cross-check with Claude (05.12.2026).** GSK permission (verification of data read from the booklet) and team-lead approval were reported by the user and recorded on issue #7. On the same day, after a real test showed the device reader missing or misreading most handwritten dates, the user directed that Claude's reading be used to fill and correct rows. That use goes beyond the "verification" wording. The team lead approved it, and a GSK representative said yes to it, both as reported by the user (CLAUDE-COORD-20261205-009 and -010 on #7). How it works:
- When the laptop server is started with `CLAUDE_VERIFY=on`, every photo also goes, shrunk to at most 2000 px, to the laptop's own server at `./api/verify`. That server asks Claude (`claude-opus-5-5`, effort low, fast mode with fallback to standard speed, structured output, server-side refusal fallback) for an independent transcription.
- First page of a booklet: both readers run.
  - If they match line for line, the device rows stay, each marked "Abgleich gleich".
  - Otherwise Claude's lines replace the device rows of that page. Lines both read the same way keep "Abgleich gleich". Rows the pharmacist has already reviewed or corrected are never replaced.
- After such a replacement, later pages of the same booklet are read by Claude alone, which is faster. If Claude cannot be reached, the device reads as before.
- A month-only date (YYYY-MM) becomes year-only and "uncertain"; no day is ever filled in.
- If Claude leaves the date empty but the line it copied has a day-first date in it (e.g. "3.4.15 FSME-Immun"), that date is used. Impossible dates (31.2.) and partial ones ("?.1.16") are never turned into a date.
- Claude also reports whether each line is covered by a stamp, only a signature, neither, or cannot tell. That fills the Confirmation column, which the counter needs: only stamped or signed doses count. When Claude cannot tell, the column stays empty and the pharmacist sets it with Correct.
- Claude is told that writing out a two-digit year (93 → 1993) is not uncertainty. "Uncertain" now means a character had to be guessed.
- Confirm, Correct, Does not count and Can't read are always tappable. Without reviewer initials, a tap records nothing; it jumps to the initials field and marks it.
- Nothing is confirmed automatically: every row stays pending until the pharmacist confirms, corrects or rejects it.
- There is no checkbox and no status line, at the user's request (a clean prototype). The photo hint says plainly that the photo is sent to an AI service (Anthropic).
- Scan speed:
  - Pages are read in parallel. The camera button stays active, so the next page can be photographed while earlier ones are still being read. Removing the photo, "New person" or another booklet discards readings still running.
  - The photo is sent at most 1568 px on its long edge, the size the API reads images at, so a larger upload only cost hotspot time.
  - Model: `claude-opus-5-5` by default. A faster, less thorough model can be chosen on the laptop with one line in `frontend/.env.local`: `CLAUDE_VERIFY_MODEL=claude-sonnet-5-5` or `CLAUDE_VERIFY_MODEL=claude-haiku-5-5`. Fast mode and the refusal fallback are used with Opus only. The terminal prints which model is on.
  - The 30-second target applies to the counter assistant (first input to result), not to scanning.

Safeguards:
- The key or `ant auth login` credential stays on the laptop. It is never in the page or the build.
- The server checks the request's origin, caps use at 40 calls per 10 minutes, accepts only images up to 15 MB, logs nothing, and returns sanitised fields.
- Opened from `file://` or offline, the cross-check is off and the app works as before.

Run it:
```sh
echo CLAUDE_VERIFY=on > frontend/.env.local
cd frontend && npm run build && npx vite preview --host --port 4173
```
The credential comes from `ant auth login`, or from `ANTHROPIC_API_KEY` in `.env.local` (git-ignored).

**Photo reading speed (05.12.2026).** Booklet pages are now worked on at 1600 px height. Large camera photos are shrunk to that, where before they were read at full size. The reader is loaded when the booklet tab opens and kept for the session, and both pages of a spread are read at the same time.

Benchmark on all 12 photos of B1–B5 (`npm run ocr-bench`, 4-core machine, Chromium):

| | Before | Now |
|---|---|---|
| Time per photo | 5.1 s | 2.6 s |
| Date and product right on one row | 24 % | 24 % (unchanged) |
| Junk rows | 8 | 4 |

A 4000 px camera-size photo takes 3.5 s. In the browser tour with the stand-in API, rows appear about 3 s after each photo.

**Timer.** It starts at the first input for a person and stops, turning green with "fertig", once every selected vaccine has an answer (no open question, no "information missing"). It stays frozen until "Neue Person".

**Look (06.12.2026 redesign: official clinical document).** Neutral ink greys on white, one navy accent (#173a63) for actions and selection, GSK orange only in the small brand mark. IBM Plex Sans for text and IBM Plex Mono for dates, figures and source references, bundled locally (OFL, no CDN). 4px spacing grid, radius 4–8, hairlines instead of shadows, no animation. Result cards are white with a coloured status bar on the left. Language is a menu with flags at the top right; dates are typed and shown as numbers only (DD.MM.YYYY).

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

## UI polish (05.12.2026)
Checked against two public design checklists: unslop by Damir Sokolovsky (CC BY 4.0, https://github.com/heydamir/unslop) and Hallmark (MIT, https://github.com/nutlope/hallmark). Only small, targeted fixes:
- Sentence case instead of tracked capitals: the table heads, field labels and the "Prototype" badge.
- Booklet rows: "Confirm" is the one primary action and "Correct" the secondary. "Does not count", "Can't read" and "Delete" are quiet text actions.
- Status tags are quiet outlines. Colour is kept only for those that need attention.
- No coloured glow under the scan button. "Booklet available: yes" is no longer red, which is kept for pregnancy and immunodeficiency.
- Template middle dots removed from copy. The footer no longer says "nothing leaves the device", which stopped being true once photos go to Claude.
- The hairline `Query` figure in the empty counter was removed in the 06.12.2026 redesign (it read as too playful for a clinical tool); the dependency is gone.
- Each card shows the canton's own conditions in the "allowed in this canton" row, under "Check before vaccinating", instead of folded under Notes. For Zurich they include contraindications and autoimmune disease, which the app does not ask about. The text comes from the source data and is in English only.
- Astryx (Meta's design system) was reviewed but not adopted: replacing the components the day before the demo is too large a change.

## Booklet → counter check (B1, Meier Laura, born 14.03.1992, ZH, age 34)
Expected counter answers when every row is confirmed with a stamp:
- Pages 3–4 only (MMR 1993/1997, FSME-Immun 03.04.2015, 08.05.2015, 19.01.2016):
  - TBE: booster due since 19.01.2026; self-pay on 05.12.2026, covered on 15.01.2027.
  - DTP: no dose documented, so refer to a doctor.
  - Influenza: optional, self-pay.
  - The other five: not recommended at 34 with no risk factor.
- All pages: DTP becomes up to date (Boostrix 22.05.2017, next 2037); TBE as above.
- A row without stamp or signature, or not confirmed, makes that vaccine "Need info".

## Patient explanation window (05.12.2026)

On the **Patienten-Info** tab, **Patienten-Fenster öffnen** opens the explanation in its own browser window on a
laptop. On an iPad/iPhone it opens full screen in the same tab, with a close button: Safari pauses or reloads a
background tab, which wiped the conversation in testing. If a laptop browser blocks the window, the same full-screen
view is used, with a note.

- **Only the vaccines possible today** (GIVE_COVERED / GIVE_SELFPAY) are highlighted, each with cost, timing and,
  where fetched, Infovac's disease and side-effect texts word for word (benefits / downsides). Other discussed
  vaccines get one line each. The sheet states that it recommends no particular vaccine.
- **Timing**: flu and Covid-19 are yearly for the autumn/winter season (sources flu_cov_65, covid_rec_65); the sheet
  says whether the season is now (Sept–Feb) or starts in autumn. TBE: 3 doses, booster every 10 years
  (tbe_schedule); a due date from the booklet is shown.
- **Two on one day**: shown only when at least two are possible and the engine says TOGETHER_OK (all case vaccines are
  non-live; source coadmin, D01 §5a p. 43: no interval needed between non-live vaccines).
- **Words explained**: 8 terms (booster, basic insurance, self-pay, non-live vaccine, risk factor, side effect,
  medical order, contraindication), in DE/FR/EN/IT. The patient picks the language in the window.
- **Questions**: answered by Claude on the laptop server (`/api/explain`, `server/claude-explain.mjs`) **only from
  the sheet text**. If the sheet does not answer it, or it asks for advice, a choice or a diagnosis, the window shows
  the team's fixed sentence (insufficient data / no reliable conclusion, for safety and transparency, please ask
  your doctor). The model never writes that sentence. A note asks not to type names or personal details.
  Approved for this prototype by GSK's representative and the team lead, **as reported by the user on 05.12.2026**
  (recorded on issue #7).
- **Memory only**: the conversation is held in the page, reset when the answers change or with "New person";
  nothing is stored or logged (the server logs failures by error code only).
- **Print** prints the whole explanation, including every question and answer. **End conversation** stops further
  questions.
- **QR code** ("Zum Mitnehmen") holds a **link to a take-home page on the laptop** (`…/#mitnehmen=…`). The page
  shows the whole explanation (rebuilt from codes in the link, with the Infovac texts and word list) plus the
  conversation, and a **Save as PDF** button (on iPhone: Print → Save to Files / Share). The data sits after `#`,
  which browsers never send to a server: the laptop serves only the app and stores nothing. Questions that would make
  the code too big are left out (they are on the printout). Limits: the phone must be on the same Wi-Fi as the laptop;
  the app must be opened via the laptop's network address, not `localhost`; scan with the phone's camera app, not the
  Google app (which sent the earlier plain-text summary to Google); the link stays in the phone's browser history.
  A public host would need team approval (deployment, Infovac rights).

Switching: on with `CLAUDE_VERIFY=on` (same credentials and model as the cross-check); `CLAUDE_EXPLAIN=off` turns
questions off while keeping the cross-check. Without the laptop server the window still works, without questions.
Infovac texts appear only where `scripts/fetch_patient_info.py` was run (not committed); English has links only.

## Welcome screen and consultation navigation (05.12.2026)
The app opens on a welcome screen (`frontend/src/features/home/`, an isolated component: navigation only, no patient data, no
clinical logic). Dark navy / medical teal bento layout with glass surfaces, an animated network (booklet, clinical evidence,
professional verification, patient understanding), and three modules: Vaccination booklet scan, Pharmacist Copilot
(counter) and Patient Explainer, each with its own heading per language (the hero line too). Tiles: 30 s scan-to-timeline target (60 s maximum), 8 vaccine categories, 4 languages, Future Vision.
It is labelled "Demonstration with fictional data · no sign-in, no access control": there is no authentication, and navigation is
not access control. "Start consultation" and "Vaccination booklet scan" begin a NEW consultation (previous answers, photos, results and
conversation are cleared); the logo in the rail returns home, and "Back to the current consultation" resumes without clearing.
The app is named VaxBridge. Future Vision keeps the typing focus while the app clock ticks (it used to move focus to the
dialog every second, which closed the iPad keyboard in the live simulation).

Also in this change: a patient question still waiting when the consultation changes is cancelled and its late answer dropped;
the booklet cross-check is abandoned after 60 s (the device reading stands). Speed (05.12.2026, after a 129 s page on the iPad):
the reader loads when the app opens (first reader first); whichever reader finishes first is shown (if the cross-check answers
and the device is not done 2 s later, its rows are used); on cross-check-only pages the device starts as back-up after 15 s;
the laptop terminal prints how long each cross-check took. The per-page timing line was removed at the project owner's request; the Patient Explainer shows general information per vaccine (Infovac's own words, no verdict, no personal cost)
before any assessment.

Not applied, at the project owner's instruction (05.12.2026): wiring Codex's demo release boundary / independent insurance
service date, the personalised-output NO-GO, limiting Q&A to the reviewed claim catalogue, and hiding unreviewed educational
texts. Answers, Claude Q&A and the Infovac texts stay as they are.

## Interactive layer (05.12.2026)
Green means done / confirmed, yellow means still open. Tabs fade in when switched. In the counter, each section shows a yellow dot
while open and turns green with a tick when complete; the next open section is briefly highlighted and scrolled into view only if
it is off-screen (no extra taps). Result cards and timeline entries fade in one after another; expandable panels (calculation,
notes, approval) fade their content in. The timeline has a progress strip (confirmed / to review / rejected) and coloured rail
nodes; tapping the source crop opens a full-page zoom (buttons 100–500 %, pinch on iPad, Escape closes) centred on the marked
place. The patient conversation shows chat bubbles, a typing indicator and four fixed starter questions per language; they are
sent through the same bounded answer path as typed questions (answered only from the sheet, or refused). Motion is switched off
with the system's "reduce motion" setting; print stays plain. No new dependencies: Vercel UI SDK (@ui-sdk/react 0.1.0-beta.24,
beta), AI Elements (shadcn/Tailwind/AI SDK based; docs host not reachable from the build machine) and json-render (generative UI,
Zod 4) were evaluated and not installed.

## Future vision · concept (05.12.2026)
A small "✦ Future vision · concept" button in the footer opens a separate full-screen concept simulation
(`frontend/src/features/vision/`). It does not change the prototype: it is loaded only when opened, shares no state with the
counter assistant, booklet reader or patient explainer, makes no network request and stores nothing. A permanent ribbon says
"CONCEPT · FICTIONAL DATA · not part of the GSK prototype". All people, pharmacies, demand figures and prices are fictional.

Sections: Overview (the 2021 meineimpfungen.ch lesson), Security (patient-held encrypted record, zero-knowledge Swiss backup,
30-second single-use code, data minimisation, signed entries, access log/revoke, E-GD later; risk table), Live simulation
(patient phone with code, status, reminders, visit preparation and access log; pharmacy terminal that opens the record with the
code once, one-tap signed documentation and an "End session" clean sweep), Pharmacy radar (closest vs closest suitable pharmacy,
fictional map), Switzerland (canton tile map with a fictional demand index and a weekly season planner with table view; minimum
group size 20), Business model (certified security key + GSK licence per pharmacy, GSK-operated or accredited Swiss hosting that
cannot read records; illustrative revenue calculator, not a forecast), Roadmap and the rules kept (neutrality, opt-in, no overclaiming).
Medical content ideas (five things to know, benefits vs risks, body map) are left out until they have reviewed sources.

## Look update (05.12.2026)

Lighter blue accent (#2b6fd6, dark mode #5c9cf2), counter sections as cards with soft depth, the safety answers as one segmented control per question, pill-shaped risk chips, a quieter header (icon-only light/dark switch) and a two-line phone header. Structure and behaviour unchanged.

## Light / dark display (05.12.2026)

A "Hell / Dunkel" switch sits in the header next to the language menu. It starts from the device setting and is kept in memory only (nothing stored). The patient window takes over the choice; print is always light.

## Vaccination timeline review ("Missing Chapter", 05.12.2026)

The booklet tab now shows **"Impfverlauf prüfen"**: every extracted entry as a card on a vertical timeline, oldest
full date first; year-only and undated entries last (no day is ever invented).

- **Card:** date, vaccine as read (+ recognised antigens), state badge, source page, the reader's own confidence
  (or "unknown"; never a clinical probability), stamp/signature, and why it cannot be confirmed yet.
- **Six states:** Bestätigt / Korrigiert / Zu prüfen / Unklar / Verworfen / Angaben fehlen, the states of the shared
  contract `integration/booklet-timeline.mjs` (Codex-owned, copied unchanged from 74c39be with `sha256.mjs` and
  `.d.mts`). The start state follows the contract: no full date or no vaccine → information missing; unreadable →
  unclear; else needs review. Only confirmed and corrected entries are history (`review` is derived from the state).
- **Source detail ("Quelle"):** the highlighted crop cut out of the original photo, the whole page with the place
  marked, the extracted text, why the entry exists (device OCR, Claude cross-check, demo transcript, typed), the
  original reading, confidence, and the full action history.
- **Where the place comes from:** device OCR keeps each line's real bounding box (sticker + date line joined as one
  box). Claude now returns a `region` per line (fractions of the photo; sanitised on the server). It is labelled
  "estimated by Claude – please check". Rows without a place cannot be confirmed: "Stelle markieren" lets the
  pharmacist drag the place on the page. That counts as a correction.
- **Actions:** Bestätigen, Korrigieren (date, vaccine, stamp/signature; "Korrektur bestätigen" records the edit and
  the separate "corrected" review in one explicit step, if nothing is still open), Unklar, Angaben fehlen,
  Zählt nicht (rejected), and an optional note per action. Initials are now **optional** (user's task, 05.12.2026).
  Without them the time is still recorded; with photos the contract records a session reference.
- **Confirm is blocked** when the date is not a full date, the vaccine is missing or is not one of the 8 assessed
  groups (MMR, hepatitis, HPV → mark "does not count"; it stays visible), there is no stamp/signature, the line is
  unreadable, or (with photos) page, place or text are missing. These are the contract's evidence checks.
- **Every photo is kept in memory** for the consultation (not just the latest). All are revoked on new person or
  another booklet. Nothing is stored.
- **Handoff to the counter:** with photos, "use in counter" rebuilds the contract's review from the original
  readings, replays every recorded correction and review in time order, and calls `prepareHandoff`. Only if it is
  `ready_for_assessment` is the history linked to the counter. The handoff record (review metadata, exclusions)
  is kept next to the booklet and each used entry shows "In Beurteilung verwendet". Any unresolved row, or a
  duplicate, blocks the handoff and the reasons are listed. All rows rejected → "Keine dokumentierte Impfung
  gefunden" + "Fehlende Einträge beweisen nicht, dass nicht geimpft wurde."
- **Demo transcriptions (no photo)** use the same states and evidence checks except page/place. A visible note says
  they cannot be traced to a place in a booklet.

Limitations: `recordAssessmentUse` is not called (the counter cannot yet return a receipt that proves the adapter
consumed exactly that set); "used" means "in the handoff". Claude's regions are estimates; the device OCR box is
only as good as the line detection. The crop is shown to the pharmacist, but crop accuracy is not tested
automatically. Legibility mapping: an uncertain reading with text counts as legible for the contract; the pharmacist
checks it on the crop before confirming (to be agreed with Codex).

## Counter → overview → patient view (06.12.2026)

- **Counter:** one line per vaccine (name + answer, plus "overdue" if any). No sources here, so the page stays short.
- **Overview (Patienten-Info tab):** opens by itself once the checklist is 6/6 and every vaccine has an answer (once per
  person; "Zurück zum Schalter" and "Alle Details ansehen" switch back and forth). Every vaccine with all sourced
  details: the four rule layers, canton conditions, notes, approval. Printable.
- **"Ihre Möglichkeiten":** opens the patient view with ONLY the vaccines possible today (plain words, Infovac texts,
  timing, two-on-one-day, questions, print, QR). Named "possibilities", not "recommendations": nothing is recommended.
- The former plain-words handout on this tab was removed; its content lives in the patient view.

## Live demo script (about 3 minutes, prototype answers)
**Before going on stage:** run from `feature/frontend`:
1. `npm ci --prefix frontend`
2. `npm run patient-info --prefix frontend`
3. `npm run build --prefix frontend && npx --prefix frontend vite preview`

Canton ZH; the date is the day of the demo. Say once at the start: "Prototype. GSK authorised us to test it with these rules; it is not for patient care."

| # | Do | The screen shows | Say |
|---|---|---|---|
| 1 | Age `55`, tap Grippe + Herpes Zoster | Two cards "Information fehlt", progress 2/6 | "GSK's example. It doesn't guess: it needs three safety answers and risk factors." |
| 2 | Schwanger *Nein*, Immunschwäche *Nein*, Impfausweis *Nein*, Risikofaktoren *Keine bekannt* | Flu: "Heute impfen – selbst bezahlt" (optional, not covered, allowed in ZH, no doctor). Shingles: "Nicht empfohlen" (under 65). Each card shows "Für Prototyp-Tests freigegeben von GSK · 05.12.2026" | "Under 30 seconds. Every line has its source: tap a chip and you see the exact passage." |
| 3 | Tap a citation chip (e.g. D02 §4.6) | Document, version, page, original quote | "Explicit rules, not a language model." |
| 4 | Change the age to `66` | Flu: self-pay (before 1.1.2027 insurance does not pay pharmacy vaccination). Shingles: doctor needed (no booklet) | "Change one fact: the answer and its reasons change." |
| 5 | Set the date to 15.01.2027 | Flu becomes "Heute impfen – von der Grundversicherung bezahlt" | "The insurance reform from 1 January 2027 is built in." Keep this date for the rest of the demo: before it, every pharmacy vaccination is self-pay. |
| 6 | Age back to `55`, Risikofaktoren: tap Grippe-Risikoerkrankung; then Schwanger *Ja* | Flu covered (risk indication); with pregnancy "An Ärztin/Arzt verweisen" with the reason | "Pregnancy always goes to the doctor. The tool does not diagnose." |
| 7 | FR, then DE | Same verdicts | "Same answer in every language." |
| 8 | Tab Impfausweis → demo booklet B3 → initials `AB` → confirm the lines, mark the unstamped Covid lines "Zählt nicht" → use in counter → answer the three safety questions | Flu covered, shingles not due, dT "information missing" (1968 has only a year), TBE covered | "Nothing in a booklet counts until the pharmacist confirms it. A year without a day stays open." |
| 9 | Tab Patienten-Info → FR → Drucken | Plain verdict per vaccine plus Infovac's own text | "For the patient, in their language." |
| 10 | Neue Person | Empty | "Nothing is stored." |

Checked in the engine and in the browser on 05.12.2026: 55 gives self-pay and not recommended on both dates; 66 gives self-pay on 06.12.2026 and covered on 15.01.2027; 55 with flu risk gives covered on 15.01.2027 only; B3 as in step 8 on 15.01.2027.

Fallback: if the patient texts were not fetched, the sheet shows links only.

## Pitch notes (prototype version)
**Message:** a counter assistant that answers in under 30 seconds, from rules GSK authorised for this prototype, with a source for every line, and that still says "I don't know" when it lacks a fact.

**Numbers you can say (05.12.2026):**
- 1039 of 1039 engine checks pass.
- 74 frontend tests pass.
- 61 of 61 quotes are found word for word in D01 to D05.
- The cantonal table is identical to the xlsx (208 rows).
- The GSK example takes 6 taps.
- 0 network requests; nothing stored.
- Photo reading of the booklet: product found for 87 % of entries, date and product both right for 24 %. That is why every line needs the pharmacist.

**Do not claim:** clinical validation, public release, that the OCR reads handwriting, or that GSK approved the rules for patient care. The authorisation is for prototype testing.

**Likely questions:**
- *"Who approved this?"* GSK's representatives authorised the rule file for prototype testing on 05.12.2026. It is recorded in the rule file and shown on every answer. For real use, each rule would need a named qualified reviewer.
- *"What if a fact is unknown?"* No answer: it asks. Unknown is never treated as "no".
- *"Why self-pay in December?"* Before 1.1.2027 insurance doesn't pay pharmacy vaccination. Show step 5.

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
