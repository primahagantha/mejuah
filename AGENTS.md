# Mejuah Boilerplate — Agent Context

Canonical rules for AI agents working in this repo (`CLAUDE.md` and `.cursorrules` point here). Keep this file **under 8 KB** — put deep guides in `docs/` so nothing is silently truncated.

## Stack & Targets

Astro 7.5 (`output: "server"`, static pages prerendered) + React 19 islands + Tailwind 4.3, Hono 4.13 RPC at `/api/[...all]`, Drizzle 0.45 + Postgres 16, Better-Auth 1.7.31 (email/password, OAuth, TOTP 2FA), R2 presigned uploads (memory fallback), Resend + React Email, Upstash rate-limit (pass-through when unconfigured), `@t3-oss/env-core`, TanStack Query 5, Zustand 5, Biome 2.6, Vitest 5.1, Playwright 1.63, TypeScript 7.1, pnpm.

- Deploy targets via `DEPLOY_TARGET`: `node` (default, Docker included), `vercel` (build on Linux/CI; Windows hits EPERM symlink), `cloudflare` (compiles; runtime unverified).
- Platform-specific DB/storage code lives **only** under `src/server/platform/`.

## Architecture & Invariants

```text
src/
  middleware.ts        # Security headers on SSR HTML responses
  pages/               # index, login, signup, two-factor (prerendered), dashboard (SSR), api/[...all].ts
  layouts/ components/ # BaseLayout, Header, Footer, ui/*
  islands/             # AuthButtons, LoginForm, SignupForm, ItemsDashboard, Uploader, TwoFactorSetup, TwoFactorVerify
  features/items/      # Vertical CRUD slice (api.ts, hooks.ts, store.ts, components/*)
  lib/                 # api-client (hc<AppType>), auth-client, query-client, utils
  server/
    index.ts           # createApp(), apiRoutes chain, AppType
    core/              # env.ts (25 server + 1 client), db.ts, schema.ts, logger.ts
    auth/              # Better-Auth (appName "Mejuah", cookiePrefix "mejuah", 2FA issuer "Mejuah")
    email/             # Resend singleton mailer + React Email templates
    middleware/        # 8 files: logger, headers, cors, origin, rate-limit, auth, error, validation
    platform/          # Hyperdrive-aware db(), S3/memory storage (head/exists/presignPut/delete)
    routes/            # health, me, items, storage
drizzle/               # migrations + idempotent seed.ts (blocked when NODE_ENV=production)
tests/                 # unit/** (Vitest, 20 files / 51 tests), e2e/** (Playwright headless)
docs/                  # 13 detailed guides (architecture, security, presets, testing, deploy, etc.)
```

**Load-bearing invariants — never break:**

1. Register every Hono route on the `apiRoutes` chain in `src/server/index.ts`, never directly on the `basePath("/api")` app, or `AppType` / `hc<AppType>` silently drifts.
2. Keep middleware order fixed: `requestLogger → headersMiddleware → corsMiddleware → originMiddleware → bodyLimit (1 MB → 413) → rateLimitMiddleware → routes → notFound / onError`.
3. Pass the shared `validationHook` as the 3rd arg to every `zValidator(...)`. Return errors via `jsonError()` (`{ error: { code, message, requestId, fieldErrors? } }`).
4. Scope every user query by `eq(table.userId, user.id)` and `isNull(items.deletedAt)`.
5. Always read env vars via `env` from `src/server/core/env.ts` (never raw `process.env` in app code). Exact `UPLOAD_ALLOWED_MIME` default: `image/png,image/jpeg,image/webp,image/gif,application/pdf`.
6. Static prerendered pages bypass `src/middleware.ts` on `@astrojs/node`; mirror headers in `vercel.json` / `public/_headers` / reverse proxy.
7. **Modern Web Guidance (mandatory for UI/web/SEO work):** consult `GoogleChrome/modern-web-guidance` first (`npx modern-web-guidance@latest search "<topic>"` or `legacy-scan .`) before changing HTML, CSS, DOM, dark mode, SEO, or performance code. Keep `<meta name="color-scheme">` synced with `.dark`, `@astrojs/sitemap` active, `noindex` on auth/private routes, and JSON-LD factual.

## Commands (Verification Gate)

- Dev: `pnpm dev` · Build: `pnpm build:node` / `build:vercel` / `build:cloudflare`
- DB: `pnpm db:generate` · `pnpm db:migrate` · `pnpm db:seed` · `pnpm db:reset -- --force`
- Quality: `pnpm lint` (Biome) · `pnpm typecheck` (`astro sync && tsc --noEmit`; `astro check` requires TS ≤ 6) · `pnpm test` (Vitest) · `pnpm test:e2e` (Playwright, headless always) · `pnpm test:a11y`
- Branch: `master` (`pnpm commitlint` checks `origin/master..HEAD`). Never bypass hooks with `--no-verify`.

## Coding & Security Rules

- TypeScript strict, zero `any`, explicit return types on exported functions, Biome formatting (2 spaces, double quotes, semicolons, width 100).
- Never commit `.env`, secrets, or `.codegraph/`. Run `codegraph init` after large refactors if using codegraph (keep the index fresh before trusting it).
- Check `res.ok` on every RPC/fetch call. Never log email HTML/tokens in production. Require `NODE_ENV !== "production"` guards on seed/reset scripts.
- Conventional Commits: `type(scope): subject` (lowercase, imperative, ≤ 100 chars).

## Deeper Docs (Read On Demand)

- [docs/architecture.md](docs/architecture.md) · [docs/security.md](docs/security.md) · [docs/authentication.md](docs/authentication.md) · [docs/database.md](docs/database.md) · [docs/storage.md](docs/storage.md) · [docs/testing.md](docs/testing.md) · [docs/presets.md](docs/presets.md) · [docs/ai-agents.md](docs/ai-agents.md) · [docs/troubleshooting.md](docs/troubleshooting.md)
