# Evidence registry
`backend.evidence.registry.EvidenceRegistry` is an in-memory, local registry with no network, database or model calls. It accepts records containing:

- citation: an unchanged EvidenceCitation v1 object (citation_id is the evidence ID; includes exact passage, version/date, effective interval and page or worksheet/cell).
- document_title, original_url, source_kind (primary or secondary), related_rule_ids.

`get(id, verified_only=False)` returns a defensive copy or None. `search(query)` performs case-insensitive all-token lexical matching and returns copies in stable ID order. Search can return unverified/secondary records: retrieval is not authorization.

`supports(rule, assessment_date)` returns evidence IDs only for matching exact provenance, a related rule ID, verified primary evidence and an applicable effective interval. It rejects future publication dates, expired evidence and D02 before 2027-01-01. A URL alone is insufficient. The caller must have reviewed and verified both the rule and its evidence; no automated extraction sets verified status.

The engine additionally requires an explicit activated_rule_ids allowlist. No real rules, evidence records or activated IDs ship with Task 02. Synthetic tests use token statements explicitly unrelated to clinical/legal truth.

Primary sources prevail over secondary summaries, but ingestion never automatically reconciles them. Preserve conflicts and obtain reviewer resolution; unresolved conflicts stay unknown/contradictory. Verified primary rules with disagreeing outcomes produce contradictory; no priority is invented.

Schema v1 currently supports page OR worksheet/cell locators, not a section-only locator. Use an actual page/cell; do not fabricate one. Section extensions and a typed safety-rule contract require team approval before schema changes. Empty related-rule lists and section-only records are not supported in the current registry interface.

## Real-source staging
240 candidate passages now have local staged evidence records with exact extracted text/page/offset and source checksum linkage. Publication/effective dates and clinical meaning remain unresolved; these are NOT active EvidenceCitation entries and are not loaded into the registry. Do not confuse locally extracted text with visually verified verbatim source wording, especially tables, rotated text or D04 OCR. Curate only after human review; leave the active registry/rule allowlist empty meanwhile.

## Native-JS reconciliation
`python -m scripts.audit_js_evidence --engine <pinned-engine-root> --pack <local-pack> --inventory <local-ingestion-report> --output data/processed/alignment/native-evidence-audit.json` preserves native IDs, original quotes/versions, page or worksheet cells, source/runtime hashes and comparison status locally. It never grants verification or activation. T01 inspection is bound to the contained metadata-resolved path whose checksum was checked; unavailable/mismatched sources cannot supply evidence. Current269 records remain unverified; incomplete exact dates cannot be made into valid active registry entries. Source text and derived records are not committed.
