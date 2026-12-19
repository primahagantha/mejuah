---

name: semantic-commits
description: Conventional Commits and semver releases for this boilerplate. Use when committing, versioning, or tagging.
---

# Semantic Commits and Releases

## Commit format

`type(scope): subject` — enforced by commitlint (`commitlint.config.mjs`) in the `commit-msg` hook, so a bad message fails locally.

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Scope:** optional, kebab-case, names the bounded context or area — `auth`, `items`, `storage`, `api`, `core`, `platform`, `web`, `ui`, `db`, `email`, `ci`, `docs`, `deploy`, `hooks`, `release`.
- **Subject:** lower-case, imperative, no trailing period; header ≤ 100 chars; body lines ≤ 100 (warning).
- **Breaking:** `feat(api)!: ...` or a `BREAKING CHANGE:` footer → major bump.

Validate a message before using it: `printf '%s' "fix(api): normalize error codes" | npx commitlint`.

## Discipline

- One logical change per commit; never mix a refactor with a behavior change.
- The subject states the observable change, not the process ("fix envelope", not "address review feedback").
- Never `--no-verify`. If `pre-commit` (lint-staged, gitleaks) or `commit-msg` rejects the commit, fix the cause.
- A failed commit is not amended into shape — fix and make a new commit.

## Versioning

Semver derived from commits since the last tag: `fix`/`perf` → patch, `feat` → minor, breaking → major. Docs/test/chore-only ranges do not warrant a release.

Release flow (see also `/release`):

1. Gate green: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`.
2. Move `CHANGELOG.md` entries from `## [Unreleased]` into a dated version section (Keep a Changelog headings).
3. `pnpm release:patch` | `release:minor` | `release:major` — wraps `npm version`, which writes `package.json`, commits `chore(release): vX.Y.Z`, and tags.
4. Push branch and tag only when asked.

Never hand-edit `version` in `package.json`, and never tag without a changelog entry.
