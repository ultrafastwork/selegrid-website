---
name: release
description: Release or deploy the Selegrid website - verify, commit, bump the package.json version, tag vX.Y.Z and push, which starts the GitHub Actions deploy. Use when the user says "release", "deploy", "ship it" or "push to production".
---

# Release

Pushing a tag `vX.Y.Z` on `main` starts `.github/workflows/deploy.yml`. Background: `.agents/docs/deployments/Deployment-&-Git-Workflow.md`. Never connect to the VPS.

1. Inspect: `git status --short`, `git diff`, `git log origin/main..HEAD --oneline`. Be on `main`, not behind origin; otherwise stop and ask. The newest tag and `"version"` in `package.json` should match. With no tag yet, release the current version without a bump.
2. Run the `verify-site` skill. Any failure: stop and report, no commit.
3. Commit pending changes in logical commits, files staged by name (AGENTS.md, Git).
4. Bump `"version"` with the Edit tool: a `feat:` since the last tag means minor, otherwise patch. Major only when asked. Commit alone: `vbump: X.Y.Z`.
5. `git tag -a vX.Y.Z -m "vX.Y.Z"`, then `git push origin main`, then `git push origin vX.Y.Z`. Never force, never move a pushed tag: fix forward.
6. Watch: `gh run list --workflow deploy.yml --limit 1`, `gh run watch <id> --exit-status`. On failure show `gh run view <id> --log-failed` and stop.
7. Report the commits, the version, the tag, which checks ran and the deploy's result.
