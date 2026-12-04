# Demo plan
Live demo of the working prototype (fictional data only). Reference date in the app: 05.12.2026; the scripted cases use the dates below.

## Before the presentation (on the presentation laptop)
1. `npm --prefix frontend ci`, then `npm --prefix frontend run patient-info` (needs internet once: Infovac texts), then `npm --prefix frontend run build`.
2. `npm --prefix frontend run preview` and open the printed address. Keep `frontend/dist/index.html` as offline fallback (everything except photo reading works from the file).
3. Have one booklet photo (B5, printed stickers read best) on the laptop for step 5. Never commit it.
4. Rehearse once with Wi-Fi off and time steps 1–2 (target under 30 s per question).

## Script (about 2 minutes)
1. Date 15.01.2027, quick entry `55, Grippe + Zoster, ZH` → both cards ask one more question instead of guessing; answer *No* to the flu risk question and to immunodeficiency → flu self-pay (voluntary), shingles not recommended. Open a source chip: document, version, date, page, exact passage.
2. Change age to 66 → changed cards are marked: flu covered; shingles now asks for the booklet → *Yes* → covered. Switch to FR → identical answers.
3. Canton NE + pneumococcal at 70 → doctor needed: the cantonal text prevails over pharmaSuisse, and the conflict is shown.
4. Booklet tab → B4 → confirm the unreadable entry → TBE catch-up and dT booster due, with "Show calculation" → "Use in counter".
5. Upload the booklet photo → "Read photo" → every row arrives uncertain and unstamped → confirm, correct, mark unreadable.
6. Patient info → the disease and side effects from Infovac with source and date → FR → print.

## What to explain
- Rules are explicit data (`engine/data`), each tied to a quoted passage; all 61 quotes match the official PDFs word for word; 512 accuracy checks pass. No language model decides.
- Missing information → a question or "information missing" with where to check; conflicting cantonal texts → the rule that prevails, with the conflict shown.
- Privacy: everything runs in the browser, nothing is stored or sent.

## Known limits (say them)
- Photo reading is an assistant: on old handwriting most dates must be typed (B1–B5: date and product right on one row for 22 % of entries; printed stickers much better).
- Clinical content has not been reviewed by an independent pharmacist; the data pack is frozen at 02.12.2026.
- Infovac texts are shown with permission still to be requested; English has links only (Infovac has no English pages).
