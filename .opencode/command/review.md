---

## description: "Run the full pre-push gate for this boilerplate: Biome, typecheck, unit tests."

# /review

Run from the repo root, in order, and report observed output:

1. `pnpm lint` (`biome check .`) — must be clean; fix with `pnpm format` (`biome check --write .`).
2. `pnpm typecheck` (`astro sync && tsc --noEmit`) — TS strict, no `any`, explicit return types on exports.
3. `pnpm test` (`vitest run`) — full unit suite in `tests/unit/` must pass untouched-by-you or green-with-your-changes.
4. Self-review the diff: `apiRoutes` invariant intact (`src/server/index.ts`), every `zValidator(...)` uses `validationHook` (`src/server/middleware/validation.ts`), middleware order unchanged, no server env in client code, E2E still headless.

Do not commit on red. E2E (`pnpm test:e2e`, `pnpm test:a11y`) is opt-in here, not part of this gate.
