---

## description: "Create a Conventional Commit for staged work in this boilerplate, validated by commitlint before committing."

# /commit

Never write a commit message from memory — derive it from the actual diff, then validate it.

1. Inspect what is staged: `git status --short` and `git diff --cached`. If nothing is staged, stage only the files that belong to one logical change; never `git add -A` when the tree holds unrelated work.
2. Pick the type from the observable change: `feat` (new capability), `fix` (bug/contract correction), `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
3. Pick a kebab-case scope naming the bounded context or area: `auth`, `items`, `storage`, `api`, `core`, `platform`, `web`, `ui`, `db`, `email`, `ci`, `docs`, `deploy`, `hooks`, `release`.
4. Write the subject lower-case, imperative, no trailing period, header ≤ 100 chars. Describe the observable change, not the process.
5. Validate before committing: `printf '%s' "type(scope): subject" | npx commitlint`. Exit code must be 0.
6. Commit. The `commit-msg` hook runs commitlint again, and `pre-commit` runs lint-staged plus gitleaks when it is installed.

Breaking changes: add `!` after the type/scope (`feat(api)!: ...`) or a `BREAKING CHANGE:` footer — either forces a major bump.

Rules: one logical change per commit; never `--no-verify`; if a hook rejects the commit, fix the cause rather than working around it.
