# Decision engine (Impf-Kompass)

The team's deterministic rules engine, added unchanged from the first build session. It is the single source of
clinical, cantonal, coverage and due-date decisions. The frontend calls it through `frontend/src/integration/` and never
re-implements its logic.

| Path | Content |
|---|---|
| `src/engine.js` | Pure decision functions (UMD: `VaxEngine` global or Node module) |
| `src/i18n.js` | DE/FR/EN text for every engine code (UMD: `VaxI18n`) |
| `data/rules.json` | National rules, sources and citations (doc, section, page, quote) |
| `data/cantons.json` | Generated from the cantonal table, 26 cantons × 8 vaccines |
| `data/products.json` | Booklet product names → antigens → case vaccine |
| `tests/run.js` | Accuracy test set |
| `tests/fixtures/booklets.json` | Fictional booklets B1–B5, hand-transcribed |
| `scripts/` | Data generation and quote checks (need the data pack in `datapack/`, which is never committed) |

```sh
node engine/tests/run.js                                              # accuracy test, must stay 100%
python3 engine/scripts/check_quotes.py datapack/01_Official_documents # every quote on its PDF page
python3 engine/scripts/build_cantons.py datapack/02_Cantonal_table.xlsx
```

Ownership: backend/rules (Codex). Its output is not yet mapped to `schemas/v1` (see docs/DECISION_LOG.md).
