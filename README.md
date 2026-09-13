# Astro Fullstack Boilerplate

A production-shaped, type-safe fullstack starter: Astro shell with React islands, a Hono backend serving all API logic, Drizzle ORM on Postgres, Better-Auth (including TOTP two-factor), Cloudflare R2 storage, Resend email, and Upstash rate limiting. One codebase deploys to Node/VPS or Vercel via `DEPLOY_TARGET`.

![Landing page of the demo](docs/images/landing.png)

**Core**

![Astro 7](https://img.shields.io/badge/Astro-7-FF5D01?style=flat-square&logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Hono 4](https://img.shields.io/badge/Hono-4-E36002?style=flat-square&logo=hono&logoColor=white)
![Drizzle 0.45](https://img.shields.io/badge/Drizzle-0.45-C5F74F?style=flat-square&logo=drizzle&logoColor=black)
![Postgres 16](https://img.shields.io/badge/Postgres-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Better-Auth 1.7](https://img.shields.io/badge/Better--Auth-1.7-020817?style=flat-square)
![Tailwind 4](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)

**Platform and quality**

![Cloudflare R2](https://img.shields.io/badge/Cloudflare_R2-F6821F?style=flat-square&logo=cloudflare&logoColor=white)
![Resend 6](https://img.shields.io/badge/Resend-6-000000?style=flat-square)
![Upstash](https://img.shields.io/badge/Upstash-00E9A3?style=flat-square)
![Vitest 5](https://img.shields.io/badge/Vitest-5-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Playwright 1.63](https://img.shields.io/badge/Playwright-1.63-2ADE72?style=flat-square&logo=playwright&logoColor=black)
![pnpm 10](https://img.shields.io/badge/pnpm-10-F69220?style=flat-square&logo=pnpm&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

## Try the demo in 60 seconds

Prerequisites: Node >= 20, pnpm, Docker (for local Postgres).

```sh
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:4321`. The seed creates user `test@example.com` with 20 sample items. Sign up for a new account, open the dashboard, create an item, upload a file, then turn on two-factor in the Security section.

No external accounts needed to start: without Upstash credentials the rate limiter passes through, without R2 credentials storage uses an in-memory provider, and OAuth buttons appear only when their credentials are configured.

## What is inside

| Layer    | Technology | Why it is here / where it lives |
| -------- | ---------- | ------------------------------- |
| Shell    | Astro 7 (`output: "server"`, static pages prerendered) | Static markup ships zero JS; `src/pages/`, `src/layouts/`, `src/components/` |
| UI       | React 19 islands + Tailwind 4 | Interactivity only where needed — narrowest `client:*` directive per island (`src/islands/`); theme tokens in `src/styles/global.css` |
| API      | Hono 4.13, typed via `hc<AppType>` | All logic at `/api/[...all]` → Hono app; `AppType` in `src/server/index.ts` is the single source of truth |
| DB       | Drizzle ORM 0.45 + Drizzle Kit, Postgres 16 | One parameterized schema for all targets (`src/server/core/schema.ts`, `drizzle/`) |
| Auth     | Better-Auth 1.7 | Email/password, verification, reset, OAuth, TOTP 2FA (`src/server/auth/`, `src/lib/auth-client.ts`) |
| Storage  | Cloudflare R2 presigned PUT (+ in-memory fallback) | Browser uploads straight to R2; confirm verifies bytes exist (`src/server/routes/storage.ts`) |
| Email    | Resend 6 + React Email | Welcome, verify, reset, 2FA templates (`src/server/email/`) |
| Limits   | Upstash sliding-window rate limit | Pre-auth, IP-keyed; passes through when unconfigured (`src/server/middleware/rate-limit.ts`) |
| Env      | `@t3-oss/env-core` | Separate server/client schemas — secrets never reach the bundle (`src/server/core/env.ts`) |
| State    | TanStack Query 5 + Zustand 5 | Server state via Query, ephemeral UI state via Zustand (`src/features/`, `src/lib/query-client.ts`) |
| Quality  | Biome, Vitest, Playwright (headless), axe-core, Lighthouse CI | Static → unit → E2E → a11y → perf (`tests/`, `.lighthouserc.json`) |
| Runtime  | Node >= 20, pnpm (every tool is also npx-runnable) | `DEPLOY_TARGET` picks the adapter; Docker image for VPS included |

## How a request flows

```mermaid
flowchart LR
    B[Browser] --> A[Astro pages + islands]
    A -->|"/api/*"| H[Hono app]
    H --> MW[logger → headers → cors → origin → rate-limit]
    MW --> R[apiRoutes chain]
    R --> Auth{Better-Auth session}
    Auth --> DB[(Drizzle / Postgres)]
    R --> S3[R2 presigned uploads]
    R --> M[Resend email]
    A --> S[Static prerendered pages]
```

Middleware order is load-bearing — never reorder it. Enforcement details live in [docs/architecture.md](docs/architecture.md) and [docs/security.md](docs/security.md).

Highlights for evaluators:

- **Type-safe API** — `AppType` is the single source of truth; client and server cannot drift. Every failure returns `{ error: { code, message, requestId, fieldErrors? } }`.
- **Complete auth story** — sign up, verification, reset, OAuth, session-aware UI, fail-closed dashboard guard, TOTP enrollment with QR + backup codes, and a second-factor sign-in page.
- **Demo domain included** — `items` CRUD plus R2 uploads, so every layer has a working example to copy.
- **Hardened defaults** — fixed middleware order, origin verification, CORS allowlist, mirrored security headers on API responses.

## Which preset fits your project?

This boilerplate ships batteries included, but you rarely need all of it. Answer three questions:

1. Do visitors need accounts? No → trim auth (Preset 1, 2, or 5).
2. Does the browser save anything server-side? No → trim the API (Preset 1 or 5).
3. Deploy target today: VPS/Docker (`node`, default) or Vercel? Cloudflare Workers compiles but its runtime path is still unverified.

Start from the questionnaire and trim table in [docs/presets.md](docs/presets.md): portfolio/landing, simple game or interactive site, SaaS MVP (the default shape), large team app, or fully static site — each with the exact files to keep, trim, or extend.

## Deploy overview

`DEPLOY_TARGET` selects the Astro adapter and the platform DB/storage wiring. Runtime-specific code lives only under `src/server/platform/`; Hono core stays runtime-agnostic.

| Target       | Adapter              | Command                  | Status      |
| ------------ | -------------------- | ------------------------ | ----------- |
| `node`       | `@astrojs/node`      | `pnpm build:node`        | Supported, Docker image included |
| `vercel`     | `@astrojs/vercel`    | `pnpm build:vercel`      | Supported; build on Linux/CI (Windows hits an EPERM symlink step) |
| `cloudflare` | `@astrojs/cloudflare`| `pnpm build:cloudflare`  | Compiles; runtime unverified (needs a real Hyperdrive ID and binding threading) |

Per-target guides: [Node](docs/deployment-node.md), [Vercel](docs/deployment-vercel.md), [Cloudflare](docs/deployment-cloudflare.md).

## Project structure

```text
src/
  pages/                  # Astro routes (index, dashboard, login, signup, two-factor)
  pages/api/[...all].ts   # delegates every /api/* request to the Hono app
  layouts/ components/    # Astro shell and static UI
  islands/                # React islands (AuthButtons, LoginForm, SignupForm,
                          #   ItemsDashboard, Uploader, TwoFactorSetup, TwoFactorVerify)
  features/               # client feature slices (api, hooks, store, components)
  lib/                    # api-client (hc<AppType>), auth-client, query-client, utils
  server/
    index.ts              # Hono app, apiRoutes chain, AppType
    routes/               # health, me, items, storage
    middleware/           # logger, headers, cors, origin, rate-limit, auth, error, validation
    core/                 # env, db, schema, logger
    auth/                 # Better-Auth options + hooks
    email/                # Resend mailer + React Email templates
    platform/             # runtime-specific DB + storage (only place for these)
drizzle/                  # migrations + seed (test@example.com + 20 items)
tests/                    # unit/** (vitest), e2e/** (playwright, headless always)
.opencode/                # agents, skills, commands
docs/                     # thirteen guides plus the landing screenshot
```

See [docs/architecture.md](docs/architecture.md) for the full picture, including the `apiRoutes` invariant: add every future Hono route to the `apiRoutes` chain in `src/server/index.ts`, never directly on the basePath app, or RPC types silently diverge.

## Commands

Every script exists in `package.json`. Run via `pnpm <script>` (or `npx <underlying tool>`).

<details>
<summary>Full script reference</summary>

| Script             | Command                                             |
| ------------------ | --------------------------------------------------- |
| `dev`              | `dotenv -e .env -- astro dev`                       |
| `build`            | `astro build`                                       |
| `preview`          | `dotenv -e .env -- astro preview`                   |
| `build:node`       | `cross-env DEPLOY_TARGET=node astro build`          |
| `build:vercel`     | `cross-env DEPLOY_TARGET=vercel astro build`        |
| `build:cloudflare` | `cross-env DEPLOY_TARGET=cloudflare astro build`    |
| `db:generate`      | `drizzle-kit generate`                              |
| `db:migrate`       | `drizzle-kit migrate`                               |
| `db:push`          | `drizzle-kit push`                                  |
| `db:seed`          | `tsx drizzle/seed.ts`                               |
| `db:reset`         | `tsx scripts/db-reset.ts`                           |
| `db:studio`        | `drizzle-kit studio`                                |
| `docker:up`        | `docker compose -f docker/compose.yml up -d`        |
| `docker:down`      | `docker compose -f docker/compose.yml down`         |
| `lint`             | `biome check .`                                     |
| `format`           | `biome check --write .`                             |
| `typecheck`        | `astro sync && tsc --noEmit`                        |
| `test`             | `vitest run`                                        |
| `test:watch`       | `vitest`                                            |
| `test:e2e`         | `playwright test`                                   |
| `test:a11y`        | `playwright test tests/e2e/a11y.spec.ts`            |
| `commitlint`       | `commitlint --from origin/main --to HEAD`           |
| `release:patch`    | `npm version patch -m "chore(release): v%s"`        |
| `release:minor`    | `npm version minor -m "chore(release): v%s"`        |
| `release:major`    | `npm version major -m "chore(release): v%s"`        |
| `prepare`          | `husky`                                             |

</details>

Daily loop: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`. Full walkthrough in [docs/getting-started.md](docs/getting-started.md), fixes in [docs/troubleshooting.md](docs/troubleshooting.md).

Notes:

- Typecheck uses `astro sync` because `astro check` requires TS ≤ 6 and this repo uses TS 7.
- E2E is headless always (`headless: true` in `playwright.config.ts`); `--headed` is debug-only.
- Git hooks: pre-commit runs `gitleaks protect --staged` when gitleaks is on PATH, then lint-staged (Biome); pre-push runs `tsc --noEmit` and `vitest run`.

## AI context and agents

- `AGENTS.md` is canonical — architecture, commands, coding and security rules, commit convention, release flow, agent playbooks, and decision records. `CLAUDE.md` and `.cursorrules` point at it with a short summary rather than duplicating it.
- `.opencode/agent/` holds `architect`, `backend`, `frontend`, `reviewer`, `security`, and `guide` subagents.
- `.opencode/skill/` holds the repo skills (Hono RPC, Drizzle, Better-Auth, R2 presign, Upstash, Zod, TanStack Query, Zustand, Playwright, axe-a11y, plus SEO/audit skills adapted from `every-app/open-seo`, `web-perf-lighthouse`, and `wcag-a11y`). Each skill is mirrored to `agent/skills/`, `.agents/skills/`, and `.claude/skills/` so every agent harness can use it.
- `.opencode/command/` holds `/db-migrate`, `/review`, `/new-island`, `/deploy`, `/index-code`, `/commit`, `/release`.
- The `guide` subagent answers how-to questions from these docs. See [docs/ai-agents.md](docs/ai-agents.md).

## Commits and releases

Conventional Commits (`type(scope): subject`) enforced by commitlint in the `commit-msg` hook. Versioning is semver derived from commit types; releases update `CHANGELOG.md` then run `pnpm release:*`. See [CONTRIBUTING.md](CONTRIBUTING.md) and the Commit Convention section of `AGENTS.md`.

## Testing

Four layers: static (Biome + `tsc`), unit (Vitest, 42 tests), E2E (Playwright, headless), and accessibility (axe spec over `/`, `/login`, `/signup`, `/two-factor`). Details, speed rules, local QA commands, and the CI graph live in [docs/testing.md](docs/testing.md).

## Security

Threat model, reporting process, and hardening defaults are in [SECURITY.md](SECURITY.md) and [docs/security.md](docs/security.md). Never commit `.env` or secrets; gitleaks guards the pre-commit hook when installed.

## Contributing

Trunk-based flow, conventional commits, and the test/lint gate are described in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT.
