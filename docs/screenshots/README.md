# VaxBridge screenshots

Captured on 05.12.2026 from the running application (production build served by `vite preview`), in English, with Playwright (Chromium).

**Application revision:** `5b1728bf56bd938e86c13df261857054ad773d30` (branch `feature/frontend`)

| File | View | Size |
|---|---|---|
| 01-homepage-dark.png | Welcome screen, dark theme | 1440×900 @2x |
| 02-homepage-light.png | Welcome screen, light theme | 1440×900 @2x |
| 03-vaccination-booklet-scan.png | Booklet scan: synthetic page read on the device, with its reading time | 1440×900 @2x |
| 04-vaccination-timeline.png | Vaccination timeline review of that page | 1440×900 @2x |
| 05-pharmacist-copilot.png | Counter assistant with answers and the result summary | 1440×900 @2x |
| 06-patient-explainer.png | Patient sheet "Your vaccination information" | 1440×900 @2x |
| 07-future-vision.png | Future Vision concept (separate simulation) | 1440×900 @2x |
| 08-ipad-workspace.png | Consultation in progress on iPad Pro 11, landscape | 1194×834 @2x |

## Data used
- Booklet: a page created independently for this showcase (fictional birth date 02.03.1958, generic vaccine names, labelled "SYNTHETIC EXAMPLE"), visible in 03 and 04. The page image itself is not committed. No GSK data pack images, documents, demo booklets or personal data.
- Consultation: fictional answers typed in the app (age 68, canton ZH, no risk factors).
- Read on the device only (Tesseract). The AI cross-check and patient questions were off; no API key was used.

## What is genuine
- All results, sources and approval labels are the application's own output for these inputs; nothing was edited.
- The timeline entries show "Needs review": the app does not let unstamped entries be confirmed, and that rule was not bypassed.
- Reading time shown in 03 is the measured value on the capture machine.
