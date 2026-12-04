# Missing Chapter companion proposal — team acknowledgement pending

Keep all v1 schemas and frontend contracts unchanged. Since v1 forbids additional properties, adding even an optional per-entry field is not backward compatible. Use a separately versioned **sidecar document**, joined by `extraction_id` and `entry_id`. Existing consumers receive the original v1 extraction unchanged.

Proposed sidecar version: `0.1.0-draft`. No production consumer or rule activation is authorized by this proposal.

| Field | Proposed constraint |
|---|---|
| extraction_id | Must identify the accompanying v1 extraction |
| pages | Unique stable page_id, document_id and positive physical page_index |
| annotations | Unique entry_id referencing an existing extraction entry and physical page_id |
| bbox | Null when unavailable; otherwise normalized x/y/width/height, positive dimensions, x+width≤1 and y+height≤1 |
| raw_text | Original wording; retained locally, never interpreted as instructions |
| extraction_state | candidate / uncertain / unreadable / rejected |
| review | pending / confirmed / corrected / rejected; completed reviews require local reviewer identity and timestamp |
| corrections | Typed before/after VaccinationEvent v1 snapshots and reason; stable event ID, ordered chain, last after matches current candidate |

Native booklet `page` means a vaccine heading, not a physical page identifier. Do not substitute it for page_id. Native stamp/signature does not establish pharmacist confirmation. Missing bounding boxes remain null.

A sidecar never promotes an extraction into patient history. Explicit pharmacist confirmation remains a separate action under the existing v1 gate. Unreadable/rejected entries cannot become confirmed doses; uncertainty cannot become negative history. Correction snapshots retain original values and provenance.

Coordination handoff for Claude and the team lead: acknowledge the companion approach, physical-page identifiers, correction chain and explicit confirmation seam before implementing an extension. No acknowledgement or agreed implementation revision has been received. This is a finalized proposal for review, not an approved shared schema.
