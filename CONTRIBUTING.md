# Contributing

Read [AGENTS.md](AGENTS.md) and the relevant files in [docs/](docs/) before starting. Use GitHub issues for features, bugs, and technical tasks. Agree on scope and acceptance criteria, record one owner per task, and coordinate overlapping edits using [docs/TASKS.md](docs/TASKS.md).

## Branches

| Branch | Purpose |
|---|---|
| `main` | Stable version |
| `feature/*` | New functionality and planned improvements |
| `fix/*` | Bug fixes |

Start from current `main` and create a short-lived branch with a descriptive name. Open a pull request into `main`, link the issue, and ask a teammate to review the diff against the acceptance criteria. Merge after review and relevant checks, then clean up the branch. Coordinate any shared-branch changes with its owner and avoid force pushes.

Keep changes small. Update affected requirements, architecture decisions, task status, run instructions, and test evidence in the same PR as the change. Record actual test outcomes and known limitations. Follow [SECURITY.md](SECURITY.md) when handling credentials or demo data.
