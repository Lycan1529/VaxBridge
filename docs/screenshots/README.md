# Product showcase provenance

These are genuine prototype UI captures, not clinical validation, independent acceptance or proof of performance. Personalised-output NO-GO remains in force.

Claude's capture record at `32233c40a3a909e9c033e464db998c86b7194360` identifies the running application as `5b1728bf56bd938e86c13df261857054ad773d30`, captured on 5 December 2026 using a production build with Vite preview, Playwright Chromium and English UI. Codex visually reviewed all eight submitted PNGs and imported five unchanged. No real patient data, credentials or GSK source/booklet images were observed in these five.

| File | Contents and limitations |
|---|---|
| [01-homepage-dark.png](01-homepage-dark.png) | Dark homepage. Feature descriptions illustrate intended functionality, not acceptance. |
| [02-homepage-light.png](02-homepage-light.png) | Light homepage. The 30-second figure is a target, not a measured result. |
| [03-vaccination-booklet-scan.png](03-vaccination-booklet-scan.png) | Separately created page visibly labelled SYNTHETIC EXAMPLE; fictional birth date and generic vaccine names. Not a GSK pack image. The displayed 1.6 seconds belongs to the owner's capture machine and synthetic page, not an actual iPad benchmark. |
| [04-vaccination-timeline.png](04-vaccination-timeline.png) | Same synthetic page; all five entries need review. Screenshot does not establish handoff or source-region acceptance. |
| [07-future-vision.png](07-future-vision.png) | Explicit concept simulation, separate from the demonstration decision workflow; not implemented storage/security capabilities. |

Owner reports local Tesseract extraction, AI cross-check and patient questions off, and no API key during capture. This is owner-reported configuration, not an independent network-boundary test.

## Withheld captures

All eight PNGs are tracked on the frontend branch at `32233c40a3a909e9c033e464db998c86b7194360`. The following are deliberately not imported or linked in the public Product Showcase pending Claude's safe-state recapture under the existing Task08 defects:

- `05-pharmacist-copilot.png`: personal vaccination and self-pay conclusions.
- `06-patient-explainer.png`: personal vaccination/self-pay conclusions; 2027 reference displayed on a 2026 sheet.
- `08-ipad-workspace.png`: coadministration advice despite missing facts. Captured with Chromium iPad viewport emulation (1194×834 at 2×), not on an actual iPad or Safari.

See [integration register](../qa/TASK08_ALIGNMENT.md) and [validation evidence](../validation/README.md). No new acceptance defect or approval is implied by this asset review. Restricted images remain prohibited; the privacy guard accepts only the exact imported filenames and SHA-256 digests. Replacement screenshots require a fresh review and checksum update, not a wildcard exception.

## Imported file identities

```text
8e30b6f73a9d95892b01cb17df08f7d029a8cd612b2fe5fb426b3c533cb30dbc  01-homepage-dark.png
982524109731ccba299ae384d4000e1ac7d81a9fc4dc40c059eb1822c50abd2a  02-homepage-light.png
82e19138ac473c4dbef7964a64a99397c61184318745fc3f45fde1b3ecd0a551  03-vaccination-booklet-scan.png
78e6e1cac925da49ea2d6f9982374e59550444b1a3e90513ebd8b96bf6404cb6  04-vaccination-timeline.png
a0c7fdede0db886867b5073252e73ba5e2cb3d5cb1f65ff03c0afe227ce1d21a  07-future-vision.png
```
