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

## Foundation work
`codex/project-foundation` is the Task 01 branch. Run the README validation commands before review. Assign the four workstreams in docs/TASKS.md; names are deliberately unassigned. Schema changes require a versioned contract and affected consumer review. Keep source content out of issues, logs, tests and commits.
