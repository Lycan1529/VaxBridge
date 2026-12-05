# Task06A private transfer and adaptive questioning

Status: proposal for Claude integration; frontend hold unchanged. Fenrir **NO-GO for decision output pending integrated acceptance** remains in force. This task changes no engine, frontend, runtime adapter or clinical rule. Bundle integrity/initialisation is not acceptance or clinical approval.

## Private package

Prepared only in ignored `data/processed/demo-verification/task06a/GSK_Demo_Runtime_Private.tar.gz`. Do not attach, link for download, upload or commit it. Restricted contents stay on authorised hackathon devices. No transfer to the demonstration laptop has occurred.

Archive: **105371 bytes**, SHA-256 **a139763beedf97f72bc486df0a398b597e7700b48875ed6abb6e470950ec814f**. Expanded file bytes: **1066720** (filesystem allocation differs). Structure:

```text
GSK_Demo_Runtime_Private/
  INSTALL.txt
  MANIFEST.json
  SHA256SUMS
  verify.mjs
  runtime/
    bundle.json
    js-demo-adapter.mjs
    js-v1-adapter.mjs
    sha256.mjs
```

The single bundle embeds engine, rules, cantons, products and evidence; do not transfer those a second time. No original PDFs/workbook, booklet images, cases, raw extraction, mentor research, credentials or node_modules are needed. Node22 is the existing verifier requirement; no dependencies to install.

| Runtime file | Bytes | SHA-256 |
| --- | ---: | --- |
| bundle.json | 1035834 | e18f8f194517b9f75d85763cb60acf5745e6a3b1a519ecafd24dbad5b03c1266 |
| js-demo-adapter.mjs | 14590 | 6f2840c88652b11254f7f23c2a7a5a9ba294d0880ca17bf80e0a715064210381 |
| js-v1-adapter.mjs | 10341 | 01f2cbd10d31a1b733aa95c461120fc44c99222ea3753b3c978edc14a9c90e01 |
| sha256.mjs | 1918 | 6837d89d245d7455ff4cdb65b39428c76168f50eee5f6929df55249293b749b8 |

`SHA256SUMS` covers every other package file. External archive checksum above must be checked **before executing** the included verifier: internal hashes alone cannot authenticate a substituted package. Adapter identity: `66dccd7d8611455fd54300cb455684146387b43e`; bundled native identity: `3616d8ec0e53a86b69960987baab6b052d5aab0e`. Claude reports UI-only revision `5cb1063dc8469b8e798c0b20c1f6421b7a6f3afb`; it was not integrated/tested here.

## Transfer and install on the demonstration Mac

1. An authorised local custodian obtains the archive through an **already authorised private workstation connection** to this workspace, or uses their existing local bundle to prepare an equivalent package. This Cloud workspace cannot AirDrop directly and no private bridge is verified here. Do not use GitHub, chat attachments, a public download URL or an unapproved cloud drive as the bridge. A regenerated archive has a new checksum unless byte-identical; reverify and communicate the new identity before use.
2. On two authorised nearby Macs: verify recipient name/device in person, set AirDrop receiving to Contacts Only where possible, send only this archive, accept on the intended demonstration Mac, then turn receiving off. Alternatively, use a USB volume encrypted with APFS (Encrypted), unlocked locally; copy the archive and eject after use. Keep the unlock secret out of shell history, chat and Git. No plaintext USB copy.
3. Choose a non-synchronised local directory outside the repo and public assets. In Terminal (replace the incoming path):

```sh
umask 077
mkdir -p "$HOME/GSK-Demo-Private"
chmod 700 "$HOME/GSK-Demo-Private"
cp /path/to/incoming/GSK_Demo_Runtime_Private.tar.gz "$HOME/GSK-Demo-Private/"
cd "$HOME/GSK-Demo-Private"
shasum -a 256 GSK_Demo_Runtime_Private.tar.gz
# Compare exactly to the independently supplied archive hash above; STOP if different.
tar -xzf GSK_Demo_Runtime_Private.tar.gz
cd GSK_Demo_Runtime_Private
shasum -a 256 -c SHA256SUMS
node verify.mjs
```

Linux equivalents: `sha256sum archive` and `sha256sum -c SHA256SUMS`. Expected verifier: integrity PASS, initialisation PASS, decision_output NO-GO_PENDING_INTEGRATED_ACCEPTANCE, clinical_approval not_approved. Missing/tampered files exit2 with MANUAL_REVIEW_REQUIRED. Restart/reload requires validation again. Changes to bundle/adapter require a new receipt and acceptance candidate.

4. **Installation is not frontend wiring.** Claude's future loader must use this private path via an existing private local resource mechanism or an explicit local file picker. Do not copy evidence into frontend/public, dist, Git, telemetry or public previews. The current public code checkout need not contain the private package. Tablet delivery to authorised local devices needs the agreed private loading mechanism; no LAN/static-serving feature is authorised or implemented here.
5. Absent/unreadable/hash-invalid/initialisation-failed bundle: clear cached computed decisions and traces, show manual-review guidance, preserve entered facts/booklet review work, and offer retry. No direct native counter/booklet fallback, no cached positive decision, no apparent successful assessment. Explanations/handoff must inherit the same blocked state. This is **required frontend behaviour**, not a claim it is implemented. The packaged verifier is tested; frontend loader/routing remains pending.

## Unknown facts and minimal compatible proposal

Current adapter already accepts **omitted** additional fields as unknown. Keep UI state `true | false | unknown`; omit unknown fields when serialising. Do not map blanks to false or send null to boolean inputs (currently rejected). `primarySeriesConfirmed[vaccine]` is scoped to the selected category. Do not default any confirmation to true. False means the condition was explicitly not met, not that coverage or permission is automatically negative.

Clinical, cantonal permission, insurance, order, physician and safety results remain separate. Missing a cantonal confirmation need not erase supported clinical guidance; missing service date blocks coverage, not clinical calculation. Missing confirmed primary series withholds the affected calculation. Explicitly unresolved history can conservatively block more than one output in the current adapter; do not hide that limitation or make the UI bypass it.

Small additive proposal: an optional top-level `follow_up_requests` array, leaving existing result fields unchanged:

```ts
interface FollowUpRequest {
  id: string;                 // stable dedup key, not translated text
  vaccine: string;
  dimensions: Array<'clinical' | 'calculation' | 'cantonal_permission' | 'insurance' | 'medical_order'>;
  field: string;              // existing query/options path
  reason: string;             // structured missing-fact code
  kind: 'fact' | 'review_confirmation' | 'date';
  state: 'unknown';
}
```

**Producer belongs to validated boundary, not React clinical logic.** Emit only for a selected vaccine/dimension when a currently applicable evaluated branch or evidence-binding requirement is blocked by that missing fact. Check source/date/age/conflict applicability before asking its fact requirements. Use existing native question codes for supported patient-fact requirements and diagnostics from selected evidence `scope.requires` for confirmations. Do not determine relevance from a generic unknown result alone, invent questions for unsupported/conflicting evidence, or treat a negative hypothetical answer as established. No second clinical engine or optimistic counterfactual results in the frontend. This metadata extension is proposed, **not yet implemented**; current generic SOURCE_SUPPORT_MISSING_OR_INAPPLICABLE is insufficient to distinguish missing confirmation from unsupported evidence.

| Missing input | Ask only for | Effect until answered |
| --- | --- | --- |
| primarySeriesConfirmed[selected] | A source-supported calculation that actually needs series completion | That calculation unavailable |
| staysInTbeArea | Selected TBE branch requiring exposure, not inferred from pharmacy canton | Affected TBE dimension unknown |
| cantonalConditionsConfirmed | Otherwise supported selected canton permission | Permission unknown; clinical remains independent |
| insuranceServiceDate | User requests insurance result | Insurance/order unknown |
| insuranceConditionsConfirmed | Date-applicable source-supported coverage branch | Insurance unknown; never force self-pay |
| medicalOrderConfirmed | Order decision is required and an order could unblock coverage | Order requirement remains visible; coverage unknown |

Ask shared questions once per assessment, group the applicable confirmations in one panel, allow “unknown / review later”, and keep answers on route/language changes. Invalidate only affected confirmations when underlying facts, canton, service date, evidence version or reviewed history change. Never retain pharmacist confirmation after an edit without reconfirmation. Safety currently has no validated automated screen: manual pharmacist review remains required, not a boolean “safe” shortcut.

A visible editable **service date preset to today's Europe/Zurich calendar date** is compatible. Label “Service date (today, editable)”; keep clinical date independent. Treat the preset as proposed until the pharmacist submits/confirms the displayed context, then send it explicitly as insuranceServiceDate and trace its origin outside the unchanged adapter API. Revisit it on a new session/day; never silently update an existing assessment or copy a historical clinical date. A future chosen date stays prospective. Missing DOB can leave changed-date coverage unknown; do not fabricate age. Omission must still work if the user declines insurance assessment. Pre-2027 unknown coverage is not evidence of self-pay: neither Claude's example claims nor source absence establishes that negative conclusion.

## Frontend scope and timing

After hold lift: one asynchronous validated initialisation, all assessment routes through it, citation alias lookup through runtime.citation, additive question metadata rendering, visible independent service date, per-dimension unknown states and manual fallback propagated to Counter/Booklet/Explainer/handoff/reset. No unvalidated fallback switch. Keep source/identity metadata local. Provide exact integrated SHA for Fenrir's route, history/correction, date, provenance and performance acceptance.

Expected interaction effect: no upfront five-field checklist; no questions for irrelevant dimensions; one grouped panel only when needed; today's visible date adds no separate typing for a confirmed same-day service. Actual tap count/time is **not measured**. Do not promise the 30-second target or trade confirmations for speed; time both mandatory examples and unknown/manual fallback on the target iPad after integration.

Executed here: archive roundtrip + full checksum/runtime initialisation PASS; tampered and missing bundle -> exit2/manual review; 40 omitted-fact checks (eight existing cases × five additional facts) valid; missing service date always insurance unknown; missing series confirmation withholds the two calculations; explicit null boolean rejected. These are narrow dependency checks, not integrated acceptance. No extraction repeated or rules changed. Physical delivery, laptop installation, frontend failover and adaptive metadata remain unexecuted/pending.
