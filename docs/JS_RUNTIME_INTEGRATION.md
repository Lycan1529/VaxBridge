# JS → shared v1 integration
The proposed runtime is JavaScript only; Python validates/prepares/tests offline. No HTTP service or new runtime dependency is introduced.

```javascript
import { assessV1, adaptExtraction } from './integration/js-v1-adapter.mjs';
const response = assessV1(nativeEngine, patientContextV1, 'influenza', { language: 'de' });
// Same context with language:'fr' produces identical assessment data.
```

`nativeEngine` is Claude's create(...) result, not a second engine implementation. Input is the unchanged PatientContext; categories use the unchanged v1 enums. `response` retains the documented `{ok, assessment}` / `{ok:false,error:{code,fields}}` envelope. Errors contain no raw exceptions or patient values. No network/storage/logging occurs in the adapter.

The adapter's current output is deliberately unknown/unapproved. It calls native counter only for structurally valid contexts with complete key inputs and empty history. It never invents birth dates, risk negatives, product names or signatures. Nonempty history remains blocked until native/shared contracts can represent the same verification and date semantics. The final combined native verdict is never an authorization field.

Unverified complete citation metadata can be projected with `toEvidenceCitation`; verified claims are always downgraded to unverified. Incomplete, future, expired or early-D02 citation metadata is not made current. True registry verification/activation is unfinished and cannot be supplied by an arbitrary options flag.

`adaptExtraction({extraction_id, entries})` is a separate extraction-only path. It does not accept native clinical booklet statuses as OCR output. Stamps/signatures and legibility do not become pharmacist confirmation; every candidate is unconfirmed and requires review. Partial dates stay unknown. Raw text/page/box/corrections cannot currently be represented losslessly: see BOOKLET_SCHEMA_PROPOSAL.md.

## Test and reference snapshot
CI checks out the native snapshot bf9a6460b809d4dce2b0b8776d5ab405884e01e6 under ignored runtime-reference/, executes `node engine/tests/run.js` there, runs adapter tests and validates their JSON through unchanged v1 schemas. Restricted runtime datasets are not recopied into this branch. Locally use a read-only engine snapshot outside the repository and set GSK_JS_ENGINE_ROOT for cross-language probes.

The adapter is not imported by Claude's React branch yet. Team lead must coordinate that owner change after native safeguards are fixed; direct native calls are not protected by this adapter. No frontend or engine-owned file was modified here.
