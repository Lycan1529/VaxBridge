# Technical architecture
Status: Draft | Owner: TBD

## Stack decision guide
| Need | Candidate approach |
|---|---|
| Clickable concept only | Figma prototype |
| Interactive single-user demo | Static HTML/CSS/JS or familiar frontend framework, local mock data |
| Persistent multi-user workflow | Familiar frontend + managed database/auth (e.g. Supabase), if permitted |
| Custom server logic | Familiar backend (e.g. FastAPI or Express) only if needed |
| AI capability | Mock first or approved API with server-side credentials and fallback |

Choose based on team familiarity, demo needs, available accounts, privacy and time; no mandatory vendor.

## Selected design
- Frontend:
- Backend (or none):
- Data storage (or none):
- Auth (or none):
- Hosting (or local):
- Rationale and alternatives:

```mermaid
flowchart LR
  U[User] --> UI[Interface]
  UI --> L[Core logic]
  L --> D[Data or mock]
```
Replace this illustrative diagram once the architecture is agreed.

## Data and integrations
| Entity / integration | Fields or contract | Real/mock | Privacy risk | Failure fallback |
|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD |

## Security baseline
No secrets in browser or commits; validate input; use synthetic data; enforce server-side authorization if multi-user; no real payments; check third-party terms and event rules.

## Run commands
Install: TBD | Start: TBD | Test: TBD | Build: TBD
