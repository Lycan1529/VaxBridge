# Security

## Credential management

- Keep API keys, tokens, passwords, and private keys in local ignored files or the approved secret store. Keep `.env.example` limited to names and non-secret placeholders.
- Give credentials the minimum permissions they need and keep server credentials out of client code. Use synthetic demo data.
- Review the staged diff, logs, screenshots, and fixtures before sharing. Ignore rules apply to untracked files, so check tracked files independently.
- Review repository access before granting it. Keep deployment and external access subject to team approval.

## Reporting and response

Contact a repository maintainer through an existing private team channel. Include the affected path or commit, impact, and sanitized reproduction details. Keep credential values out of issues, PRs, and reports.

If a credential was exposed, revoke or rotate it immediately, check its usage and access logs, and remove it from the current files. Coordinate with the maintainer on any history cleanup and follow-up with people who have existing clones or copies.
