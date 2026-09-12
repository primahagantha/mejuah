# Project Context

This repository is a production-shaped fullstack boilerplate: Astro shell with React islands for interactive UI, a Hono backend serving all API logic at `/api/[...all]`, Drizzle ORM on Postgres with Better-Auth, Cloudflare R2 for storage, Resend for email, and Upstash for rate limiting. One codebase deploys to three targets selected by `DEPLOY_TARGET`:

- `node` (default) — self-hosted / VPS / Docker (`@astrojs/node`)
- `vercel` — serverless (`@astrojs/vercel`)
- `cloudflare` — Workers + Hyperdrive (`@astrojs/cloudflare`)

Stack: Astro 7, React 19, Tailwind 4, Hono 4.13, Drizzle 0.45 / Postgres, Better-Auth 1.7, R2, Resend 6, Upstash, t3-env, Pino 10, TanStack Query 5, Zustand 5. Package manager pnpm (every tool is npx-runnable), Node >= 20.

# Architecture

- `src/server/` owns all backend logic. `src/server/index.ts` builds the Hono app and exports `AppType` for type-safe RPC via `hc<AppType>` (`src/lib/api-client.ts`).
- INVARIANT: All future Hono routes MUST be added to the `apiRoutes` chain in `src/server/index.ts`, never directly on the basePath app — otherwise RPC types (`hc<AppType>`) silently diverge from served routes.
- `src/pages/api/[...all].ts` delegates every `/api/*` request to the Hono app. `/auth/*` on the same app is the Better-Auth handler (`auth.handler`), not part of `apiRoutes`.
- `src/server/platform/` is the only place runtime-specific code lives (DB driver and storage swap by `DEPLOY_TARGET`); Hono core stays runtime-agnostic. One Drizzle Postgres schema for all targets.
- `src/features/` holds client feature slices (api, hooks, store, components); `src/islands/` holds React islands; `src/components/` holds Astro/static UI.
- Bounded contexts: `core`, `auth`, `storage`, `items`, `email`.

# File Boundaries

- Backend: `src/server/index.ts` (app + `apiRoutes` + `AppType`), `src/server/routes/` (health, me, items, storage), `src/server/middleware/` (logger, headers, cors, origin, rate-limit, auth, error, validation), `src/server/core/` (env, db, schema, logger), `src/server/auth/`, `src/server/email/`, `src/server/platform/` (types, env, db, storage).
- Frontend: `src/pages/`, `src/layouts/`, `src/components/`, `src/islands/`, `src/features/`, `src/lib/` (api-client, query-client, utils), `src/styles/global.css`.
- Data: `drizzle/` (migrations, seed), `drizzle.config.ts`, `scripts/` (setup, db-reset).
- Tests: `tests/unit/**` (vitest), `tests/e2e/**` (playwright, headless always).
- Config: `astro.config.mjs`, `biome.json`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `wrangler.jsonc`, `vercel.json`, `.env.example`, `docker/`.

# Commands

Every command below exists in `package.json` scripts. Run via `pnpm <script>` or `npx <underlying tool>`; never require a global install.

| Script         | Command                              |
| -------------- | ------------------------------------ |
| dev            | `astro dev`                          |
| build          | `astro build`                        |
| preview        | `astro preview`                      |
| build:node     | `cross-env DEPLOY_TARGET=node astro build` |
| build:vercel   | `cross-env DEPLOY_TARGET=vercel astro build` |
| build:cloudflare | `cross-env DEPLOY_TARGET=cloudflare astro build` |
| db:generate    | `drizzle-kit generate`               |
| db:migrate     | `drizzle-kit migrate`                |
| db:push        | `drizzle-kit push`                   |
| db:seed        | `tsx drizzle/seed.ts`                |
| db:reset       | `tsx scripts/db-reset.ts`            |
| db:studio      | `drizzle-kit studio`                 |
| docker:up      | `docker compose -f docker/compose.yml up -d` |
| docker:down    | `docker compose -f docker/compose.yml down` |
| lint           | `biome check .`                      |
| format         | `biome check --write .`              |
| typecheck      | `astro sync && tsc --noEmit`         |
| test           | `vitest run`                         |
| test:watch     | `vitest`                             |
| test:e2e       | `playwright test`                    |
| test:a11y      | `playwright test tests/e2e/a11y.spec.ts` |
| prepare        | `husky`                              |

Notes:

- Typecheck note: `astro check` requires TS ≤6; repo uses TS 7, so `typecheck` = `astro sync && tsc --noEmit`.
- E2E rule: headless always (`headless: true` in `playwright.config.ts`); `--headed` is debug-only, never the default.
- Git hooks: pre-commit runs `gitleaks protect --staged` when gitleaks is on PATH, then `lint-staged` (Biome on staged `ts,tsx,js,mjs,json,md`); pre-push runs `tsc --noEmit` and `vitest run`.

# Coding Rules

- TypeScript strict, no `any` (Biome `noExplicitAny` is an error), explicit return types on exported functions.
- Biome is the only linter/formatter (2-space indent, double quotes, semicolons; line width 100). Run `pnpm lint` before committing.
- No comments in code unless strictly necessary.
- Validate every `zValidator(...)` with the shared `validationHook` from `src/server/middleware/validation.ts` so 400s carry the normalized `{ error: { code: "VALIDATION_ERROR", ... } }` envelope.
- Validate every write path with Zod; Drizzle parameterized queries only, never string-built SQL.
- Server secrets must never reach the client bundle: separate `server`/`client` schemas via `@t3-oss/env-core`.
- Client server-state goes through TanStack Query; client UI-state through Zustand.

# Security Rules

- Middleware order is fixed: requestLogger → headers → cors → origin → rateLimit → (auth on routes) → route → notFound/onError. Do not reorder.
- Never expose server env to the client; validate env with `@t3-oss/env-core`.
- Origin verification and CORS allowlist (`APP_URL`, `CORS_ORIGINS`) enforced before routing.
- Auth via Better-Auth session on protected routes; rate-limit anonymous/authed/sensitive tiers via Upstash.
- All API errors use the `{ error: { code, message, requestId, fieldErrors? } }` envelope with codes `VALIDATION_ERROR|UNAUTHORIZED|FORBIDDEN|NOT_FOUND|RATE_LIMITED|INTERNAL`.
- Gitleaks: install from `https://github.com/gitleaks/gitleaks` releases and ensure it is on PATH; `gitleaks protect --staged` runs automatically in pre-commit when on PATH. Never commit `.env` or secrets.

# Do Not

- Do not add Node-only APIs to Hono core; runtime-specific code lives under `src/server/platform/` only.
- Do not bypass `platform/` for DB or storage access.
- Do not add routes directly on the basePath app; extend the `apiRoutes` chain in `src/server/index.ts` (see INVARIANT above).
- Do not skip `validationHook` on any `zValidator(...)`.
- Do not commit `.env` or `.codegraph/`.
- Do not run E2E headed by default; do not disable headless in config.
- Do not introduce another linter/formatter alongside Biome.

# Codegraph

Prefer `codegraph_explore` before grep/read for structural questions; treat returned source as read. Project-local install only: `npx @colbymchenry/codegraph init` (never run the global `install`; wire MCP config manually). Re-index with `/index-code` after large refactors and verify coverage of `src/`, `tests/`, `drizzle/`, `scripts/`.
