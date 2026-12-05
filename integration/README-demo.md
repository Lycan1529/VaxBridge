# Fictional demonstration boundary

`js-demo-adapter.mjs` implements demo-v0 around the existing JavaScript engine. It does not implement a second medical engine. Strict production v1 is unchanged. All demo outputs retain `clinical_approval: not_approved`; requesting production mode with caller-supplied approval flags cannot enable recommendations.

## Claude integration handoff

Initialise once with the restricted bundle, then call synchronously:

```js
import {createDemoRuntime} from './js-demo-adapter.mjs';
const runtime = await createDemoRuntime(bundle);
const assessment = runtime.assess(nativeQuery, {
  language: 'en',
  insuranceServiceDate: '2027-01-01',
  mode: 'demo'
});
const citation = runtime.citation(citationId);
```

Use `runtime.citation`, including for calculation steps: validated citation aliases differ from native IDs. Check `ok` before reading results. Display the separate clinical, cantonal permission, insurance, medical-order, physician-required and safety decisions. A positive clinical decision/calculated date can coexist with legacy `NEED_INFO`: the native engine has no independent contraindication screen or general physician-referral decision. Do not portray these unknowns as permission to administer.

`query.date` is the clinical assessment date. `insuranceServiceDate` is an explicit independent extension, never an implicit default. Changed service dates require full birth date to calculate service-date age. Only the insurance/order outputs of the second invocation of the same engine are used. Future assessments are labelled prospective; pre-2027 reform coverage is withheld. Earlier-than-assessment service dates remain unsupported/unknown. No source publication day is fabricated: version wording is retained and unknown dates remain null.

Counted booklet rows require unique ID, complete valid date, `review: confirmed`, reviewer identity/time, `verified: stamp|signature`, and `legible: true`. Rejected rows do not count. Missing/ambiguous/duplicate records withhold calculations. Additional explicit confirmations are facts, never inferred from a checked UI screen:

- `facts.primarySeriesConfirmed[vaccine]`: pharmacist confirmed the complete primary series for a calculation.
- `facts.staysInTbeArea`: patient exposure, independent of pharmacy location.
- `facts.cantonalConditionsConfirmed`: applicable cantonal general conditions reviewed.
- `facts.insuranceConditionsConfirmed`: applicable coverage/product/SL conditions reviewed.
- `facts.medicalOrderConfirmed`: required order actually confirmed.

DE/FR/EN/IT use the same decision path; translate display text separately. Unsupported/conflicting evidence remains unknown. Source binding IDs identify reviewed evidence mappings, not qualified approval of native rule IDs. Trusted bundle configuration must not come from patient inputs. Bundle hashes establish identity, not a digital signature or clinical approval.

## Reproduce locally

Use the existing extraction and private review plan; do not extract PDFs again. Raw pack and derived outputs stay outside Git under ignored data directories.

```sh
python -m scripts.build_demo_bundle --help
node tests/demo/adapter.test.mjs
python -m pytest tests/demo
node tests/demo/run-private.mjs data/processed/demo-verification/task05/bundle.json data/processed/demo-verification/task05/execution-cases.json data/processed/demo-verification/task05/execution.json
node tests/demo/run-controls.mjs data/processed/demo-verification/task05/bundle.json data/processed/demo-verification/task05/execution-cases.json data/processed/demo-verification/source-derived-demo-cases.json data/processed/demo-verification/task05/controls.json
```

The builder verifies a clean immutable runtime checkout, all six actual source hashes, cached extraction edition identity, and the cantonal permission mappings before producing a five-component hashed bundle. The explicit private review plan selects supported demonstration branches. Unknown dates and source conflicts are retained. This is scoped evidence reconciliation, not blanket independent legal or qualified clinical approval.

Task05 execution against runtime `3616d8ec0e53a86b69960987baab6b052d5aab0e`: eight source-derived positive clinical cases (one per mandatory category), four-language parity, and 30 controls passed. Controls cover eight unknown-age inputs, eight production-gate inputs, eight independent service-date checks, and before/on/after boundaries for TBE and adult DT. Other prepared age/component cases have not been executed as complete runtime assessments. These results do not change the RT01–RT13 browser ledger or imply frontend integration passed. Fenrir must independently review the exact combined runtime and adapter revisions.

Claude action after the ownership hold is lifted: route every UI assessment through this adapter, replace citation lookup, collect independent service date and confirmation facts, render the separate demo decisions, and supply the resulting immutable revision for browser verification. No owner paths were changed by this handoff.

Task06A: [private bundle transfer and adaptive questioning proposal](PRIVATE_DEMO_HANDOFF.md). Package remains local and restricted; decision-output NO-GO remains pending integrated acceptance.
