![VaxBridge — Connecting history. Building trust.](docs/assets/vaxbridge-hero-banner.png)

# VaxBridge

### Connecting history. Building trust.

**AI-assisted vaccination intelligence for Swiss healthcare professionals.**

Developed for the GSK challenge at START Hack League Zurich 2026.

---

## Overview

VaxBridge is a multilingual vaccination decision-support prototype designed to help pharmacists navigate complex vaccination histories, clinical recommendations and insurance requirements within one connected consultation experience.

By combining AI-assisted document recognition, evidence-based decision infrastructure and conversational assistance, VaxBridge explores a more accessible, transparent and trustworthy approach to vaccination care.

**AI extracts. Professionals verify. Evidence governs.**

## The Challenge

Vaccination consultations in Switzerland involve several interconnected challenges:

- Fragmented and handwritten vaccination records.
- Complex vaccination schedules and booster requirements.
- Differences in cantonal pharmacy regulations.
- Changing insurance reimbursement conditions.
- Limited consultation time.
- Public concerns about digital healthcare privacy and reliability.

VaxBridge brings these elements together while preserving professional oversight and explicitly acknowledging uncertainty.

## Core Features

### 01 — The Missing Chapter

Transform paper vaccination booklets into temporary, interactive vaccination timelines.

- AI-assisted handwriting and document recognition.
- Chronological vaccination history reconstruction.
- Original source-image inspection.
- Professional confirmation, correction and rejection.
- Explicit uncertainty and missing-information handling.
- 30-second scan-to-timeline processing target.
- 60-second maximum processing deadline, requiring unfinished work to stop or usable manual review to be available; actual-device verification remains pending.

### 02 — Pharmacist Copilot

Evidence-led vaccination decision support designed for professional consultations.

- Eight vaccination categories.
- Clinical and cantonal rule infrastructure.
- Independent insurance service dates.
- Transparent calculation and evidence references.
- Adaptive follow-up questions.
- Professional review and escalation pathways.

### 03 — Patient Explainer

Make vaccination information easier to understand during a pharmacist-led consultation. The standalone patient portal is excluded from the final integration scope.

- Claude-powered conversational assistance.
- Evidence-grounded vaccination education.
- Benefits and possible side effects.
- General insurance information.
- Multilingual explanations.
- Explicit acknowledgement of insufficient evidence.

## Vaccination Coverage

VaxBridge addresses eight vaccination categories:

| Category | Scope |
|---|---|
| Influenza | Seasonal influenza |
| COVID-19 | Coronavirus vaccination |
| TBE / FSME | Tick-borne encephalitis |
| Herpes zoster | Shingles |
| DTP / IPV | Diphtheria, tetanus, pertussis and polio |
| Pneumococcal | Pneumococcal disease |
| Meningococcal | Meningococcal disease |
| RSV | Respiratory syncytial virus |

The interface supports German, French, English and Italian. Individual educational claims and decision outputs remain subject to evidence availability and verification.

## Architecture

VaxBridge separates conversational intelligence, evidence management, decision logic and professional verification. The diagram below shows the intended integration; it does not establish that all connections have passed independent acceptance.

```mermaid
flowchart TD
    A[Professional Workspace] --> B[Missing Chapter]
    A --> C[Pharmacist Copilot]
    A --> D[Patient Explainer]

    B --> E[AI-assisted Extraction]
    E --> F[Professional Verification]
    F --> G[Validated Decision Adapter]
    C --> G

    D --> H[Controlled Claude Q&A]
    G --> I[Evidence and Rules Registry]
    H --> J[Reviewed Education Catalogue]
    J --> I

    G --> K[Release Safety Boundary]
    H --> K
    K --> L[Professional Review and Patient Explanation]
```

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Interface | CSS, SVG, responsive components |
| Decision runtime | JavaScript |
| Knowledge infrastructure | Python |
| AI assistance | Anthropic Claude |
| Document recognition | Tesseract.js and AI-assisted extraction |
| Data contracts | JSON Schema |
| Testing | Vitest, Pytest and Node.js |
| Engineering workflow | GitHub Actions |

## Trust, Safety and Privacy

VaxBridge is designed around three fundamental principles:

**Confidentiality** — temporary consultation data, controlled external processing and data minimisation.

**Integrity** — traceable evidence, source versioning, professional verification and separation of AI-generated content from decision authority.

**Availability** — bounded processing, cancellation, explicit uncertainty and manual-review fallbacks.

The prototype incorporates component-level controls for:

- Evidence-grounded responses.
- Human verification of extracted records.
- Independent clinical and insurance dimensions.
- Unsupported-output restrictions.
- Session isolation and stale-response prevention.
- Source integrity and permission management.

These controls require integrated verification before operational use.

## Future Vision

Beyond the current prototype, VaxBridge explores a patient-controlled digital vaccination ecosystem featuring:

- Digital vaccination passports.
- Verified professional identities.
- Temporary consultation access tokens.
- Consent-based information sharing.
- Pharmacy vaccination availability.
- Regional demand and seasonal planning.
- Interoperability with Swiss digital healthcare infrastructure.

Future Vision is presented separately as a concept simulation, not implemented production infrastructure.

## Getting Started

### Prerequisites

- Node.js 22.12 or later
- npm
- Python 3.12 or later for offline evidence tooling and validation

### Frontend

From the repository root:

```bash
npm --prefix frontend ci
npm --prefix frontend run dev -- --host 127.0.0.1
```

Open the local URL displayed by Vite. The UI available depends on the checked-out branch; the corrected integrated candidate and its exact revision are coordinated through [Issue #7](https://github.com/Lycan1529/gsk-vaccine-navigator/issues/7).

The complete demonstration requires the authorised private evidence bundle and configuration documented in the final integration handoff. Restricted source files and credentials are not included in the repository. Keep evidence bundles, source documents, booklet images and derived restricted datasets outside Git and public application assets. See the [private-bundle handoff](integration/PRIVATE_DEMO_HANDOFF.md) and [adapter integration instructions](integration/README-demo.md).

### Engineering Validation

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-dev.txt -r requirements-ingestion.txt

.venv/bin/python scripts/validate_contracts.py
.venv/bin/python -m pytest

node --test tests/release/policy.test.mjs tests/conversation/controlled.test.mjs tests/timeline/review.test.mjs tests/performance/booklet.test.mjs
.venv/bin/python -m scripts.check_privacy

npm --prefix frontend run test
npm --prefix frontend run build
```

## Project Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Safety and governance](docs/SAFETY.md)
- [Data sources](docs/DATA_SOURCES.md)
- [Rules specification](docs/RULES_SPEC.md)
- [Technical contracts](schemas/README.md)
- [Testing and verification](docs/TESTING.md)
- [Independent QA framework](docs/qa/README.md)
- [Integration status and critical defects](docs/qa/TASK08_ALIGNMENT.md)
- [Booklet performance measurement](docs/qa/BOOKLET_PERFORMANCE.md)
- [Decision log](docs/DECISION_LOG.md)
- [Demonstration plan](docs/DEMO_PLAN.md)

## Project Status

VaxBridge is a hackathon prototype undergoing integration and independent acceptance testing.

Component-level test results do not establish clinical validation, production security or regulatory compliance.

Personalised vaccination, referral and insurance outputs remain restricted pending independent acceptance.

The 30-second processing target and 60-second deadline are engineering requirements, not verified performance guarantees. Actual iPad/Safari timing and extraction-accuracy measurements remain pending.

Educational catalogue candidates are not automatically approved content. Individual source, content, language and channel-permission requirements must be satisfied before activation.

Only authorised fictional demonstration data and permitted evidence content may be processed. This application must not be used for real patient care.

## Built For

**GSK × START Hack League Zurich 2026**

Developed through a multidisciplinary collaboration combining software engineering, business architecture, evidence research and human-centred design.

---

**VaxBridge — Connecting history. Building trust.**
