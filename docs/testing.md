# Testing

Four layers, each with its own runner and speed budget. Unit tests must be fast; E2E covers only journeys that need a browser.

## The Four Layers

| Layer         | Runner                | Location                 | What it covers                                                       |
| ------------- | --------------------- | ------------------------ | -------------------------------------------------------------------- |
| Static        | Biome + `tsc`         | whole repo               | Lint/format (`npx biome ci .`), types (`astro sync && tsc --noEmit`) |
| Unit          | Vitest 5              | `tests/unit/**`          | Middleware, routes, schema, env, mailer, platform wiring             |
| E2E           | Playwright 1.63       | `tests/e2e/**`           | Smoke, auth, items, upload journeys against `astro dev`              |
| Accessibility | axe-core + Playwright | `tests/e2e/a11y.spec.ts` | Automated a11y assertions on key pages                               |

## Headless Rule

E2E is headless always (`headless: true` in `playwright.config.ts`; Chromium project only). `--headed` is debug-only, never the default and never committed to config. The webServer block boots `astro dev --port 4321` automatically with test env (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `APP_URL`, `CORS_ORIGINS`).

## Speed Rules

- Unit tests run in `node` environment (`vitest.config.ts`, include `tests/unit/**/*.test.{ts,tsx}`, `tests/setup.ts`) and must stay dependency-light — mock the DB/mailer/Upstash at the module boundary.
- E2E is the slowest layer: keep specs to the five committed journeys (smoke, auth, items, upload, a11y) and push edge cases down to unit tests.
- CI runs `vitest run --coverage` (v8 provider) for unit and a single Chromium pass for E2E with trace/screenshot on failure only.

## Local QA Commands

```sh
pnpm lint         # biome check .
pnpm typecheck    # astro sync && tsc --noEmit
pnpm test         # vitest run
pnpm test:watch   # vitest (watch)
pnpm test:e2e     # playwright test (headless)
pnpm test:a11y    # playwright test tests/e2e/a11y.spec.ts
```

E2E needs Postgres up (`pnpm docker:up`) and migrations applied (`pnpm db:migrate`) first.

## CI Graph (`.github/workflows/ci.yml`)

```text
static ──┬──> e2e ──> (playwright-report artifact on failure)
         ├──> audit
         └──> build[node,vercel,cloudflare] ──┬──> container (Trivy HIGH,CRITICAL)
                                              └──> lighthouse (LHCI on node build)
unit (postgres service + migrate + vitest --coverage, independent)
```

Jobs: `static` (Biome + typecheck), `unit` (Postgres 16 service, `drizzle-kit migrate`, coverage), `e2e` (Chromium install + `playwright test`), `build` (matrix over the three `DEPLOY_TARGET`s), `audit` (`npm audit --audit-level=high` + gitleaks action), `container` (Docker build + Trivy), `lighthouse` (node build → serve → `@lhci/cli autorun` against `.lighthouserc.json`).
