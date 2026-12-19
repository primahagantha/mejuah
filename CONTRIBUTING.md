# Contributing

## Flow

Trunk-based: branch off `master`, open a PR, merge when green. Keep PRs small and focused; one concern per PR.

## Conventional Commits

Commits follow `type(scope): subject` and are enforced by commitlint in the `commit-msg` hook — a malformed message is rejected locally.

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- **Scope:** optional, kebab-case, naming the area — `auth`, `items`, `storage`, `api`, `core`, `platform`, `web`, `ui`, `db`, `email`, `ci`, `docs`, `deploy`, `hooks`, `release`.
- **Subject:** lower-case, imperative, no trailing period, header ≤ 100 chars.
- **Breaking:** `feat(api)!: ...` or a `BREAKING CHANGE:` footer.

Examples: `feat(auth): add login and signup forms with session-aware ui`, `fix(api): tighten error mapping, validation envelope and storage confirm`.

Check a message before committing: `printf '%s' "fix(api): normalize error codes" | npx commitlint`. Never use `--no-verify`.

## Releases

Semantic Versioning derived from the commits since the last tag: `fix`/`perf` → patch, `feat` → minor, breaking → major. Docs/test-only changes are not released.

1. Get the gate green (below).
2. Move `CHANGELOG.md` entries from `## [Unreleased]` into a dated version section.
3. Run `pnpm release:patch` / `release:minor` / `release:major` — this bumps `package.json`, creates the `chore(release): vX.Y.Z` commit, and tags it.

Never hand-edit the `version` field, and never tag without a changelog entry.

## Gate (Must Be Green)

```sh
pnpm lint        # biome check .
pnpm typecheck   # astro sync && tsc --noEmit (astro check needs TS≤6; repo uses TS 7)
pnpm test        # vitest run
pnpm test:e2e    # playwright, headless always
```

Pre-commit runs `gitleaks protect --staged` (when gitleaks is on PATH) plus lint-staged (Biome); commit-msg runs commitlint; pre-push runs `tsc --noEmit` and `vitest run`. Run `pnpm format` (`biome check --write .`) before pushing if lint complains.

## Rules That Bite

- TypeScript strict, no `any`, explicit return types on exported functions.
- Biome is the only formatter (2-space indent, double quotes, semicolons, width 100).
- Every Hono route goes on the `apiRoutes` chain in `src/server/index.ts` (see [docs/architecture.md](docs/architecture.md)).
- Every `zValidator(...)` uses the shared `validationHook`; every write path is Zod-validated.
- Runtime-specific code lives under `src/server/platform/` only; never commit `.env` or `.codegraph/`.
- Docs live in `docs/`; update the guide when you change behavior.
