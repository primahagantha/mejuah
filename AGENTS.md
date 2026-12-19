# Mejuah Boilerplate — Canonical Agent Context

Single source of truth for humans and AI coding agents (`CLAUDE.md` and `.cursorrules` point here).
**Hard size rule:** keep this file **under 20 KB** (Antigravity Desktop truncates rules above 24,000 bytes). Put deep tutorials, changelogs, and exhaustive checklists in `docs/` and link them once.

## 1. Project Identity & Stack

- **Name:** Mejuah Boilerplate (`https://github.com/primahagantha/mejuah`), MIT License.
- **Origin:** Named after _mejuah-juah_, a Karo greeting from North Sumatra wishing health and resilience.
- **CLI package:** `packages/create-mejuah` (`create-mejuah`, ready for `npm create mejuah@latest`).
- **Core versions:** Astro `7.5.2` (`output: "server"`, static pages prerendered) · React `19.3.1` islands · Tailwind `4.3.5` · Hono `4.13.7` RPC at `/api/[...all]` · Drizzle ORM `0.45.4` + Postgres 16 · Better-Auth `1.7.31` (email/password, verify, reset, OAuth, TOTP 2FA) · Cloudflare R2 presigned PUT (memory fallback) · Resend `6.50` + React Email · Upstash Redis rate limit (pass-through when unconfigured) · `@t3-oss/env-core` · TanStack Query 5 · Zustand 5 · `@astrojs/sitemap` · Zod `4.6.7`.
- **Tooling:** TypeScript `7.1.2` · Biome `2.6.11` · Vitest `5.1.2` · Playwright `1.63` + `@axe-core/playwright` `4.14.1` · Lighthouse CI · Husky + commitlint + gitleaks · `pnpm` v10 (`allowBuilds` in `pnpm-workspace.yaml`).
- **Deploy targets (`DEPLOY_TARGET`):**
  - `node` (default): `@astrojs/node` standalone, multi-stage non-root Docker image with `prod-deps` & `HEALTHCHECK`.
  - `vercel`: `@astrojs/vercel` (build on Linux/CI; Windows hits symlink `EPERM`).
  - `cloudflare`: `@astrojs/cloudflare` v15 (`pnpm build:cloudflare` compiles cleanly; live Hyperdrive requires `cloudflare.config.ts` and account verification).
  - Runtime-specific DB/storage code lives **only** under `src/server/platform/`.

## 2. Repository Map

```text
src/
  middleware.ts           # Security headers for SSR HTML responses (skips /api/*)
  styles/global.css       # Tailwind v4 @theme tokens (Uis Gara warm paper + dark mode)
  layouts/BaseLayout.astro # Canonical, OG/Twitter, color-scheme sync, JSON-LD, skip-link
  components/             # Header.astro (theme toggle, active nav), Footer.astro, ui/*
  pages/                  # index, login, signup, two-factor (prerendered), dashboard (SSR), api/[...all].ts
  islands/                # AuthButtons, LoginForm, SignupForm, ItemsDashboard, Uploader, TwoFactorSetup, TwoFactorVerify
  features/items/         # Vertical slice: api.ts, hooks.ts, store.ts, components/ItemForm, ItemList
  lib/                    # api-client (hc<AppType>), auth-client, query-client, utils
  server/
    index.ts              # createApp(), apiRoutes chain, export type AppType
    core/                 # env.ts (34 server + 1 client), db.ts, schema.ts (10 tables), logger.ts
    auth/                 # Better-Auth (appName "Mejuah", cookiePrefix "mejuah", issuer "Mejuah"), hooks.ts
    billing/              # types.ts, index.ts (Stripe HMAC-SHA256, Midtrans SHA-512, Xendit timingSafeEqual)
    email/                # Resend singleton mailer + React Email templates
    middleware/           # logger, headers, cors, origin, rate-limit, auth, rbac, error, validation
    platform/             # Hyperdrive-aware db(), S3/memory storage (presignPut, head, exists, delete)
    routes/               # health, items, storage, me, billing, orgs
drizzle/                  # migrations/ (0000..0002_abandoned_korg.sql) + idempotent seed.ts
scripts/                  # db-reset.ts (--force), create-mejuah-app.ts (local scaffold)
packages/create-mejuah/   # Publish-ready npm CLI package (bin/create-mejuah.mjs)
public/                   # _headers (Cloudflare), robots.txt, favicon.svg, logo.jpg, og-image.png
tests/                    # unit/** (21 files / 56 tests), e2e/** (10 active + full-flow.spec.ts)
docker/                   # Dockerfile (prod-deps, non-root, HEALTHCHECK), compose.yml
.github/                  # workflows/ci.yml (pnpm 10), dependabot.yml, ISSUE_TEMPLATE/, PR template
.opencode/                # 6 agents, 7 commands, 32 stack/workflow skills
.agents/skills/           # 25 design/brand/SEO/a11y skills (mirrored to agent/skills/ & .claude/skills/)
docs/                     # 14 guides including architecture, security, release-playbook, ai-agents
```

## 3. Load-Bearing Invariants (Never Break)

1. **Hono RPC chain:** register every API route on the `apiRoutes` chain in `src/server/index.ts` (currently: `/health`, `/items`, `/storage`, `/me`, `/billing`, `/orgs`), never directly on the `basePath("/api")` app, or `AppType` / `hc<AppType>` silently drifts.
2. **Fixed middleware order:** `requestLogger → headersMiddleware → corsMiddleware → originMiddleware → bodyLimit (1 MB → 413) → rateLimitMiddleware → apiRoutes / /auth/* → notFound / onError`.
3. **Validation & error envelope:** pass the shared `validationHook` as the 3rd arg to every `zValidator(...)`. Return errors via `jsonError()` (`{ error: { code, message, requestId, fieldErrors? } }`).
4. **Tenant & soft-delete scoping:** scope user queries by `eq(table.userId, user.id)` and `isNull(items.deletedAt)`. Org routes must check membership via `getOrgRole()` + `hasRequiredRole()` (`owner` / `admin` / `member`).
5. **Validated env boundary:** read env vars only via `env` from `src/server/core/env.ts` (never raw `process.env` in app code). Exact `UPLOAD_ALLOWED_MIME` default: `image/png,image/jpeg,image/webp,image/gif,application/pdf`.
6. **Mirrored security headers:** static prerendered pages (`/`, `/login`, `/signup`, `/two-factor`) bypass `src/middleware.ts` on `@astrojs/node`. Mirror CSP, HSTS, `X-Frame-Options`, `nosniff`, and `Referrer-Policy` in `vercel.json`, `public/_headers`, and your reverse proxy.
7. **Billing & storage integrity:** verify billing webhooks with `timingSafeEqual` on the raw request body (`stripe-signature`, `x-midtrans-signature`, `x-callback-token`). Storage `confirm` must verify `head()` metadata (`ContentLength` / `ContentType`) and `status === "pending"`.
8. **Modern Web Guidance (mandatory for web/UI/CSS/SEO work):** consult `GoogleChrome/modern-web-guidance` first (`npx modern-web-guidance@latest search "<topic>"` or `legacy-scan .`) before editing HTML, CSS, DOM, dark mode, SEO, or performance code. Keep `<meta name="color-scheme">` synced with `.dark`, `@astrojs/sitemap` active, `noindex` on auth/private routes, and JSON-LD factual.

## 4. Coding, Security & UX Rules

- TypeScript strict, **zero `any`**, avoid `as unknown as`, explicit return types on exported functions.
- Biome is the single linter/formatter (2 spaces, double quotes, semicolons, line width 100). Excludes `.cloudflare`, `.wrangler`, `.vercel`, `.superpowers`.
- Check `res.ok` on every RPC/fetch call (never mark upload/mutation `"done"` on non-2xx).
- CORS rejects unknown origins with `null` (never echoes `corsOrigins[0]`).
- Rate limiter reads trusted platform headers (`cf-connecting-ip`, rightmost `x-vercel-forwarded-for`, rightmost `x-forwarded-for`), normalizes UUID segments, and catches Redis errors cleanly. Note: runs pre-auth today (`RATE_LIMIT_AUTH` / `RATE_LIMIT_SENSITIVE` reserved for future post-auth tier).
- Never log plaintext email HTML, reset/verify tokens, or secrets. Check `{ error }` from Resend SDK.
- Guard destructive scripts (`drizzle/seed.ts`, `scripts/db-reset.ts`): block `NODE_ENV === "production"`, keep seed idempotent, require `--force` on reset.
- Never commit `.env`, secrets, `*.log`, or `.codegraph/`.
- UI/a11y: semantic HTML (no `<a><Button>` nesting), visible focus rings, proper `<label>`/`<form>`/error alerts, WCAG AA contrast (≥ 4.5:1), dark mode via CSS tokens (no hardcoded `bg-white`).
- Copywriting: follow `antislop-copywriting` (direct factual copy, no fabricated metrics/testimonials, no buzzword filler, avoid em dashes in marketing prose).
- E2E is **always headless** (`headless: true` in `playwright.config.ts`).

## 5. Skill Routing (Load Before Working)

Always read the matching `SKILL.md` before starting a specialized task:

| Task                                 | Skill / Source                                                              | Path                                              |
| :----------------------------------- | :-------------------------------------------------------------------------- | :------------------------------------------------ |
| HTML, CSS, DOM, dark mode, SEO, perf | `GoogleChrome/modern-web-guidance`                                          | `npx modern-web-guidance@latest search "<topic>"` |
| API routes & RPC client              | `hono-rpc`, `hono-security`, `zod-schemas`                                  | `.opencode/skill/*/SKILL.md`                      |
| Auth, sessions, OAuth, 2FA           | `better-auth`, `owasp-top-10`                                               | `.opencode/skill/*/SKILL.md`                      |
| Schema & migrations                  | `drizzle-schema`, `drizzle-migrations`                                      | `.opencode/skill/*/SKILL.md`                      |
| Uploads, email, rate limit, env      | `r2-presign`, `resend-email`, `upstash-rate-limit`, `t3-env`                | `.opencode/skill/*/SKILL.md`                      |
| Islands, state, styling, redesign    | `astro-islands`, `tanstack-query`, `zustand` + `redesign-existing-projects` | `.opencode/skill/` · `.agents/skills/`            |
| Accessibility & performance          | `wcag-a11y`, `axe-a11y`, `web-perf-lighthouse`                              | `.opencode/skill/*/SKILL.md`                      |
| Testing, linting, Docker             | `vitest`, `playwright`, `biome`, `docker`                                   | `.opencode/skill/*/SKILL.md`                      |
| Commits & structural search          | `semantic-commits`, `codegraph`                                             | `.opencode/skill/*/SKILL.md`                      |
| Prose, README, landing copy          | `antislop-copywriting`                                                      | User global skill if installed                    |

Full inventory (6 agents, 7 commands, 32 OpenCode skills, 25 `.agents/skills/`): [docs/ai-agents.md](docs/ai-agents.md).

## 6. Code Indexing & Token-Saving Playbook

Follow this order to cut token usage and avoid hallucinated paths:

1. **Structural index first (when fresh):** check `.codegraph/codegraph.db` mtime vs `src/`. If stale (it was last generated `2026-09-12`), refresh with `npx @colbymchenry/codegraph init` (never commit `.codegraph/`) before trusting `codegraph_explore`.
2. **Search narrowly before reading:** use batched glob/text searches (`files_with_matches` or `count` first) instead of dumping whole directories.
3. **Read slices, not whole large files:** use ranged reads (`StartLine`/`EndLine`, ≤ 200 lines per call) for known symbols or files > 300 lines.
4. **Delegate noisy exploration:** send broad repo audits, bulk screenshot checks, or huge logs to a read-only subagent that returns concise text findings with `file:line` citations.
5. **Avoid rule bloat:** keep `AGENTS.md` under 20 KB. Never paste file manifests, copied TS interfaces, or full test logs into rule files.
6. **Batch verification:** run `pnpm lint`, `pnpm typecheck`, and `pnpm test` together rather than re-running each separately after tiny edits.

## 7. Commands & Verification Gate

```sh
pnpm dev                  # local dev server (http://localhost:4321)
pnpm build:node           # production Node build (also build:vercel, build:cloudflare)
pnpm create-app           # local interactive scaffold CLI
pnpm lint                 # biome check . (must report 0 errors)
pnpm format               # biome check --write .
pnpm typecheck            # astro sync && tsc --noEmit (astro check requires TS <= 6)
pnpm test                 # vitest run (21 files / 56 tests)
pnpm test:e2e             # playwright test (headless; 10 active + 1 gated)
E2E_AUTH=1 pnpm test:e2e  # run full authenticated CRUD/upload/2FA/dashboard a11y spec
pnpm test:a11y            # axe-core spec over /, /login, /signup, /two-factor
pnpm db:generate          # generate Drizzle migration SQL (works offline)
pnpm db:migrate           # apply migrations to Postgres
pnpm db:seed              # idempotent dev seed (blocked in production)
pnpm db:reset -- --force  # destructive local reset (blocked in production)
pnpm commitlint           # commitlint --from origin/master..HEAD
pnpm audit --prod         # production CVE check (gate: 0 critical)
```

Before handing back work: run **`pnpm lint`**, **`pnpm typecheck`**, **`pnpm test`**, and **`npx modern-web-guidance@latest legacy-scan .`** (when touching web/UI/SEO).

## 8. Branch Protection, Commits & Release Gate

- **Default branch:** `master` (protected by GitHub ruleset **`protect-master`** ID `29975734`: blocks deletion & force-push, requires **`static`**, **`unit`**, and **`build (node)`** green checks).
- **Workflow:** branch off `master` → Conventional Commits (`type(scope): subject`, lowercase, imperative, ≤ 100 chars; **never `--no-verify`**) → PR → CI green → merge.
- **Note on Windows `lint-staged`:** avoid staging > ~60 files in a single commit (hits Windows command-line length limit); split commits by concern (`chore(deps):`, `feat(app):`, `docs:`).
- **Release Gate & SemVer Bump (full checklist in [docs/release-playbook.md](docs/release-playbook.md)):**
  1. Ensure clean `master` with all CI checks passing (`static`, `unit`, `build`, `e2e`, `lighthouse`, `audit`, `container`).
  2. Move entries in `CHANGELOG.md` from `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and update compare links.
  3. Bump version & tag (`fix`/`perf` → `pnpm release:patch`, `feat` → `pnpm release:minor`, breaking → `pnpm release:major`). Keep `packages/create-mejuah/package.json` version in sync if CLI changed.
  4. Push: `git push origin master --tags`.
  5. Publish GitHub Release: `gh release create vX.Y.Z --title "Mejuah Boilerplate vX.Y.Z" --notes-file CHANGELOG.md --verify-tag`.
  6. Publish npm CLI (requires 2FA OTP): `npm publish ./packages/create-mejuah --access public --otp=<CODE>`.

## 9. Deeper Guides (Read On Demand)

- [docs/architecture.md](docs/architecture.md) · [docs/security.md](docs/security.md) · [docs/authentication.md](docs/authentication.md) · [docs/database.md](docs/database.md) · [docs/storage.md](docs/storage.md)
- [docs/release-playbook.md](docs/release-playbook.md) · [docs/ai-agents.md](docs/ai-agents.md) · [docs/presets.md](docs/presets.md) · [docs/testing.md](docs/testing.md) · [docs/troubleshooting.md](docs/troubleshooting.md)
- [docs/deployment-node.md](docs/deployment-node.md) · [docs/deployment-vercel.md](docs/deployment-vercel.md) · [docs/deployment-cloudflare.md](docs/deployment-cloudflare.md) · [docs/getting-started.md](docs/getting-started.md)
