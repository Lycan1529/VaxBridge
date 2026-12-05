# Technical decisions
See [DECISION_LOG.md](DECISION_LOG.md) for the Task 01 decisions, alternatives and approval status. No independent decision list is maintained here.

## 2026-12-05 — Fictional demonstration verification
Team Lead authorizes source-supported demonstration-only rules across all eight categories and two calculations without making formal qualified clinical sign-off a blanket prerequisite. Demo verification and clinical approval remain distinct; source/uncertainty/date/adapter/confirmation safeguards remain in force. Unsupported or conflicting interpretations stay non-actionable. Real-world approval and production deployment are not authorized. Detailed acceptance scope: docs/qa/DEMONSTRATION_SCOPE.md.

## 2026-12-05 — Demo-v0 date extension
Codex boundary accepts explicit independent insuranceServiceDate without changing strict v1. It reuses the same JavaScript engine at that date only for insurance/order outputs, retaining original clinical date and calculations. Missing/unsupported service-date assessments remain unknown. Claude integration proposal is tracked in Issue7; no owner modules changed.
