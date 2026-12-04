# Startup Technical Kit
A stack-neutral, reusable kit for a time-boxed founder simulator. No startup concept or application code is preselected.

## Start here
1. Confirm event rules on AI, templates, external services and deployment.
2. Agree with the team on the customer, problem and one demo journey. Complete docs/PRODUCT.md and docs/MVP.md.
3. Record time budget, owners and acceptance criteria in docs/TASKS.md.
4. Choose the smallest suitable stack in docs/ARCHITECTURE.md; sketch the journey using templates/FIGMA-BRIEF.md.
5. Give Codex the prompt in templates/AI-PROMPTS.md. Keep AGENTS.md at the repository root.
6. Build one vertical slice, test it using docs/TESTING.md, then decide whether to deploy using docs/DEPLOYMENT.md.
7. Rehearse the demo using docs/DEMO.md. Record decisions in docs/DECISIONS.md.

## Suggested timebox (adjust to actual event)
| Stage | Share |
|---|---:|
| Align on problem and MVP | 15% |
| Sketch and architecture | 15% |
| Build | 40% |
| Test and stabilize | 15% |
| Demo and pitch rehearsal | 15% |

## Build strategy
Default to a responsive web prototype if appropriate; choose a different medium if the concept requires it. Use mock data honestly; add backend/auth only when central to the value proposition. No payments or production personal data by default. If deployment fails, run locally and keep screenshots or a recorded demo as fallback.

## Repository setup

Clone the private repository and open the checkout in your editor. The kit has no runtime dependencies until the team selects a stack. Follow [CONTRIBUTING.md](CONTRIBUTING.md) for branches and reviews and [SECURITY.md](SECURITY.md) for credential handling.

- [docs/](docs/) contains the working product, MVP, architecture, task, testing, deployment, demo, and decision documents.
- [templates/](templates/) contains reusable AI prompts and a Figma brief.
- [.github/](.github/) contains issue and pull request templates.
