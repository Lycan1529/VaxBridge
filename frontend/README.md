# VaxBridge frontend

How to run, test and build: [docs/FRONTEND.md](../docs/FRONTEND.md#run-it).

## Two files kept on each computer, not in GitHub
- `.env.local`: local settings (turns on the booklet cross-check and patient questions; may hold an API key). Not committed because it can hold credentials. Create it with `echo CLAUDE_VERIFY=on > .env.local`.
- `src/features/explainer/patient-info.generated.json`: Infovac's disease and side-effect texts for the patient explainer. Not committed because Infovac's texts may not be reproduced or distributed without their consent. Create it with `npm run patient-info` before `npm run build`.

Both are in `.gitignore` on purpose. After a fresh download, copy them from your previous folder or create them again. Details: [docs/FRONTEND.md](../docs/FRONTEND.md#two-files-kept-on-each-computer-not-in-github).
