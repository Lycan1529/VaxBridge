# Data validation report — current Task 02B state
All six expected source files are now available, matched to their catalogue entries and locally SHA-256 hashed. The five PDFs produce 91 page records (90 native nonempty; D04 has a separate unverified local OCR sidecar). Actual workbook normalization accounts for **208/208 unique pairs**, with **0/208 independently verified**.

Two NE workbook-versus-pharmaSuisse disagreements remain unresolved. Structural review issues include 440 formula cells, 32 missing minimum-age cells, 40 unresolved source-date labels and all 208 general conditions requiring independent verification. Source assertions and cached formulas do not authorize the app.

Prepared **240 disabled passage-review candidates** with linked staged evidence across all eight vaccines; **0 semantic clinical rules independently verified or activated**. Clinical conditions, boundaries, intervals, doses and exceptions remain requires_interpretation. No unsupported rule was inferred from metadata or selected by an LLM.

See [TASK_02B_REPORT.md](TASK_02B_REPORT.md) for inventory, per-vaccine counts, conflicts, exact limitations and the ten-part report. It supersedes earlier missing-file checkpoints in the Git history. Restricted data/outputs remain ignored; public documentation contains aggregate status only. See TESTING.md for actual tests and review evidence.
