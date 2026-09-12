# Contributing

## Flow

Trunk-based: branch off `main`, open a PR, merge when green. Keep PRs small and focused; one concern per PR.

## Conventional Commits

Subjects follow `type: short description`, e.g. `feat: add items filter`, `fix: scope file confirm to owner`, `docs: add readme, guides, security and contributing`. Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`.

## Gate (Must Be Green)

```sh
pnpm lint        # biome check .
pnpm typecheck   # astro sync && tsc --noEmit (astro check needs TS≤6; repo uses TS 7)
pnpm test        # vitest run
pnpm test:e2e    # playwright, headless always
```

Pre-commit runs `gitleaks protect --staged` (when gitleaks is on PATH) plus lint-staged (Biome); pre-push runs `tsc --noEmit` and `vitest run`. Run `pnpm format` (`biome check --write .`) before pushing if lint complains.

## Rules That Bite

- TypeScript strict, no `any`, explicit return types on exported functions.
- Biome is the only formatter (2-space indent, double quotes, semicolons, width 100).
- Every Hono route goes on the `apiRoutes` chain in `src/server/index.ts` (see [docs/architecture.md](docs/architecture.md)).
- Every `zValidator(...)` uses the shared `validationHook`; every write path is Zod-validated.
- Runtime-specific code lives under `src/server/platform/` only; never commit `.env` or `.codegraph/`.
- Docs live in `docs/`; update the guide when you change behavior.
