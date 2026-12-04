# Independent QA framework integration plan

**Goal:** Adopt Fenrir's four documents without changing requirements, identifiers or priorities.
**Architecture:** Preserve originals byte-for-byte under docs/qa; add machine-readable partial-coverage mappings and separate execution receipts. Reuse existing tests and add independent adversarial adapter regressions, not another engine.
**Spec:** User Task04 integration request and docs/qa/QA_TEST_PLAN.md.

- [x] Read all four original documents completely and inventory existing tests.
- [x] Add traceability validator tests first, demonstrate red, then implement validator and mapping. Missing/bad references and changed source documents must fail.
- [x] Add supplementary cases QA-X01–QA-X06 and P0/P1/P2 issue register; keep source-dependent outcomes blocked and unexecuted browser checks NOT RUN.
- [x] Add adversarial activation and birth-date/confirmation mapping regressions; run against existing adapter. Treat exposed runtime defects as unresolved, without modifying Claude-owned modules.
- [x] Add CI framework validation and explicit red safety-receipt generation, preserving nonzero strict acceptance and no false success.
- [x] Coordinate test dependencies through PR4; run full suite, schemas/privacy/frontend checks, independent review; update existing PR4. No merge/deploy/activation.

Review focus: forged approval flags; omitted exact birthdays; stamps mistaken for confirmation; incomplete source-linked test coverage; invalid mapping IDs or stale test references. A successful engineering run cannot satisfy clinical sign-off or demo GO.
