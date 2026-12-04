# Missing Chapter metadata proposal — approval required
No shared schema has been modified. Current v1 provides entry/event identifiers, uncertain_fields, confidence, requires_pharmacist_review, unconfirmed/pharmacist_confirmed and pharmacist_correction origin. It does not retain page identifiers, normalized bounding boxes, original raw text, correction history, or explicit rejected/unreadable entries. A native stamp/signature is not equivalent to pharmacist confirmation.

Propose a separately versioned optional per-entry `document_evidence` annotation, without renaming existing fields:

| Proposed field | Constraint |
|---|---|
| page_id | Stable identifier of original page, independent of UI order |
| bbox | x/y/width/height normalized 0–1; x+width≤1 and y+height≤1 |
| raw_text | Original extraction wording; never use it as an instruction |
| extraction_state | candidate / uncertain / unreadable / rejected |
| review | pending / confirmed / corrected / rejected, local reviewer reference and explicit review action |
| corrections | Original and corrected structured values with reason; retain provenance |

These names/shapes are proposals for Claude and the team lead, not approved API fields. Keep v1 unchanged and version any extension explicitly; constrain bounding boxes and correction types in the agreed new schema. Confirmed history is built only from a separate explicit pharmacist action. Rejected/unreadable/uncertain candidates never become negative vaccination history or confirmed doses. Until approved, retain these annotations locally alongside v1 extraction objects rather than silently dropping them or stuffing text into unrelated fields.
