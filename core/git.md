# Core — Git

Load for: branches, commits, PRs, worktrees, hooks.

## Branches

- Branch from `main` (or the repository's default). Short-lived, kebab-case: `feat/x`, `fix/y`, `docs/z`, `chore/w`.
- NEVER commit directly to `main` when the repository uses PR flow.
- Clean up merged branches only in accordance with the repository's policy and permissions.

## Commits

- One purpose per commit. Fix ≠ feature. Refactor separate from behavior change.
- Message: imperative mood, concise subject ≤ 72 chars, optional body with *why*.
- Conventional Commits where the repository uses them: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.
- NEVER commit secrets, `.env*`, credentials, large binaries, or build artifacts (unless repository convention requires them).
- NEVER commit commented-out code or debug logging.
- NEVER `git add -A` blindly. Stage only intended files.
- NEVER `--no-verify`. If a hook fails, fix the cause.

## Pull requests

- One purpose per PR. Link the issue. Describe: what, why, how to verify, risk.
- Include a **do-not-touch list** when the change is risky (files/symbols intentionally untouched).
- Prefer reviewable changes organized by concern. Large diffs warrant review of scope, not an arbitrary line-count split.
- No PR with failing checks. Docs checklist included (see [docs-system.md](docs-system.md)).
- Full checklist: [../checklists/pr.md](../checklists/pr.md).

## Worktrees (parallel agents)

- One agent per worktree. NEVER two agents writing the same working tree.
- Worktree per concern: `git worktree add ../repo-feature-x -b feat/x`.
- Merge order matters: rebase or merge `main` before final checks.
- Handoff between agents MUST list exported symbols, schema changes, env changes.

## Forbidden without explicit human approval

- Force-push to shared branches (`main`, release branches).
- History rewrite (`rebase -i`, `filter-branch`) on shared branches.
- Deleting remote branches or tags not created in this session.
- `git reset --hard` on uncommitted work you did not create.

## Hooks

- Fix hook failures. Never bypass them.
- Pre-commit: lint + format on staged files. Typecheck where fast enough.
- Pre-push: typecheck + focused tests.
- Commit hook scripts so they stay reviewable (no hidden local-only magic).

## Tags & releases

See [../checklists/release.md](../checklists/release.md). Create annotated tags (`vX.Y.Z`). Never change a pushed tag.
