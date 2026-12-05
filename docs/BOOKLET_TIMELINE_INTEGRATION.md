# Missing Chapter Timeline — Codex boundary and Claude handoff

Codex implements [booklet-timeline.mjs](../integration/booklet-timeline.mjs) and its [typed contract](../integration/booklet-timeline.d.mts). This is a separate transient sidecar around extracted evidence, not a clinical engine or an in-place change to v1/demo-v0. Claude owns the timeline screen, detail panel, crop and booklet flow. No Claude-owned file was modified here. Coordination: Issue7CODEX029; UI mapping/ownership acknowledgement remains pending.

## Minimal UI contract

Create one local `createTimelineReview({session_id,extraction_id,pages,entries})` handle per consultation/extraction. Never restore source material or reviewed flags from browser storage. Imported OCR states and usedInAssessment are ignored; new entries need review. `snapshot()` returns detached chronological entries: valid full dates oldest first, equal dates stable, partial/missing dates at end without inventing January1 or an event date. The raw extracted date and original product/source remain intact.

Render six independent review states: **Confirmed,Corrected,Needs review,Unclear,Rejected,Information missing**. Uncertainty markers explain missing dates/products/documentation/legibility/page/region/text; unknown confidence is explicit. Confidence is the provided transcription score or null, never a clinical probability, never a substitute for review. Do not manufacture a score or classify a stamp as pharmacist confirmation. Current interface is a proposed source-compatible extension awaiting Claude wiring, not a completed screen.

Each page has unique page_id/document_id,positive physical page_index and opaque **in-memory asset_ref**,not a remote/public URL. Vaccine heading/page labels from native records are not physical source-page IDs. Each entry carries:

- Stable id; display/suspected label and canonical category array (empty while unknown); raw extracted date/product.
- Source physical page_id,original extracted raw_text,creation_reason and actual nullable bbox.
- Normalised bbox x/y/width/height within[0,1],positive dimensions; unknown remains null. Crop dimensions refer to that actual retained page image.
- Provided confidence or null; review state,local reviewer/session reference,optional initials/notes,review timestamp,original values,ordered correction/review actions and derived usedInAssessment.

The source detail panel must show the original page,highlighted/cropped region,source text and creation reason. An entry without a real region **cannot be confirmed for this documented-booklet handoff**: show “source region unavailable”,offer full-page manual inspection and region selection. Existing photoY alone does not prove x/width/height; never make a full-width highlight and label it exact evidence. Missing original image/asset resolution is a UI blocker even if coordinates are syntactically valid. Codex geometry validation cannot prove a crop actually contains the right handwriting. Actual source-image/crop accuracy still needs Claude integration and independent visual review.

Additional pages/rows use `appendExtraction({session_id,pages,entries})`: prior review/correction records stay intact,new entries always need review,duplicate IDs/pages reject atomically,and existing handoff/use flags are invalidated. Never reconstruct the handle on every render or import legacy confirmed flags as actions. Keep one live handle per extraction; reject late batches with a different session.

## Actions and review integrity

`edit(id,patch,{at,reviewer_id?,initials?,notes?})` records typed before/after values/source location and returns to needs_review. Original reading is preserved. `review(id,{state,at,...})` is a separate explicit action. At is the actual `new Date().toISOString()` from the action,not the vaccination date. Review/correction actions cannot move backwards in time; initials are optional under the current user instruction. If initials/reviewer reference are not provided,a local `session:<session_id>` reference is recorded truthfully as a session identity,not authentication or qualified clinical approval.

Use state corrected only after a recorded edit; once edited,the complete review must explicitly be corrected rather than hiding the edit as confirmed. Both map to native review:'confirmed' **only at validated handoff**,with original corrected state and correction chain retained in the sidecar. Ordinary edits do not count as confirmation. Rejected/unclear/information_missing remain review states with notes/actor/time,not dates or negative vaccination facts. Confirmation requires full valid date,known category/product,legible documented source,valid page/actual region and source text/reason. Future dates are checked against the explicit assessment date during handoff.

Returned snapshots are detached; mutating a snapshot or caller usedInAssessment cannot grant approval. A digest binds review to current evidence values; it prevents stale accidental edits,not malicious JavaScript access. This local review module is not an authentication/security boundary against a hostile browser user and grants no clinical approval.

## Safe handoff to the existing adapter

```js
const snapshot = timeline.snapshot();
const handoff = timeline.prepareHandoff({
  session_id: currentSessionId,
  revision: snapshot.revision,
  assessment_date: clinicalAssessmentDate
});
if (!handoff.ready_for_assessment) {
  // Keep/manual-review this history handoff. Do not substitute empty history as “never vaccinated”.
  // General education need not depend on completing this history review.
} else {
  // The authorised coordinator may supply handoff.history to the existing validated demo adapter.
  // Keep handoff.review_metadata/exclusions locally beside that exact assessment revision.
}
```

Handoff includes only confirmed/corrected,documented,legible,traceable,full nonfuture records; rejected/unreviewed entries are never passed to the rules engine. Exact duplicate product/date events are not silently counted. The existing engine remains responsible for product recognition,combined-antigen duplicate checking and every clinical calculation. A category array is metadata,not a competing product/clinical resolver.

If any row is unresolved/invalid,the history handoff remains blocked with **history:[]**; don't silently discard ambiguous events and derive catch-up from an incomplete history. All-rejected/empty produces “No documented vaccination found” plus “Absence of evidence does not prove absence of vaccination.” It does not establish a complete negative history or turn hasBooklet into false. For unresolved candidates,show the actual unresolved state rather than claiming no vaccinations. No new vaccine/referral/insurance output is enabled; Fenrir personal NO-GO remains.

Preparing a handoff does **not** mean the engine ran. Only after the trusted application coordinator actually submits those entries to the validated adapter for a permitted assessment should it call `recordAssessmentUse({session_id,revision,assessment_ref,entry_ids})`. It accepts only the exact last-prepared entry set at the same revision; no arbitrary IDs or stale state. usedInAssessment means **included in that assessment input**,not “counted as a clinically valid dose”,“clinically approved” or permission to vaccinate. Under current NO-GO no positive decision presentation is authorised and this acknowledgement must not be fabricated. Editing/review changes clear prior use flags. Do not accept an acknowledgement from OCR/chat/request data.

`endSession()` clears retained review/page metadata and invalidates all calls on the old handle. Claude must invoke it on reset/new person/replaced extraction,discard old handoff/assessment/transcript references,cancel pending OCR/AI and revoke owned image object URLs. A previously copied receipt cannot be erased from a consumer automatically; consumers must clear it and compare current session/revision. Never append late evidence/answers from the old session.

## Claude-owned implementation checklist

1. After ownership permission,adapt existing ReviewEntry to the separate timeline sidecar while preserving IDs,original reading,review actions and correction history. Do not overwrite existing schema consumers.
2. Map real physical page/image references from extraction and retain each original page asset in memory rather than only the latest photoUrl; request actual OCR bbox or allow pharmacist region selection. Partial geometry stays null and visibly blocked. Preserve existing reader/manual fallback; no external extraction dependency added.
3. Add the chronological vertical card/list view and six-state badges using existing DE/FR/EN/IT localisation. Source detail must open actual retained page/crop with text/reason. Localise process/uncertainty messages without inventing clinical content.
4. Wire explicit review/edit/reconfirm/reject/unclear/notes actions and optional initials. Rebuild handoff from current handle before the sole validated adapter call; never use cached native prototype history or direct engine call.
5. Preserve the full sidecar/exclusion metadata locally next to the assessment; don't flatten corrected to confirmed in the visible evidence trail. Do not persist/upload source images,crops,notes or passages.
6. Verify new-person/session reset,source replacement,late OCR/Q&A,crop accuracy,four-language states,keyboard/focus and real end-to-end confirmation/handoff against an exact immutable candidate. Supply SHA through Issue7; no current visual/prototype UI acceptance claimed by Codex.

## Executed verification and limitations

Synthetic node tests cover chronology/partial dates,all review states,correction invalidation/originals,source region limits,duplicate IDs/events,nonfuture/documented gate,session/revision mismatch,optional initials,forged imported/snapshot flags,empty/all-rejected uncertainty,end-session invalidation,ordered review audit and truthful assessment-use acknowledgement. TDD failing runs preceded implementation; final14checks passed. Existing344Python regressions,12schemas,RT-map and privacy checks passed; two private synthetic TBE/DT history handoffs through the existing real demo adapter preserved the independently prepared due-date expectations. Their placeholder source metadata is test-only and proves no actual image/crop accuracy. Command: `node --test tests/timeline/review.test.mjs`.

No booklet images or restricted patient/source data in these tests. No new clinical/insurance rule,extraction service,storage,model or source catalogue. This module has no network or image-rendering capability. Frontend screen/prototype and actual highlighted source crop are **pending Claude**,not completed by a contract or a unit test. Existing Task08integration defects and personal NO-GO are not resolved by this feature.
