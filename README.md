# Astro Fullstack Boilerplate

A production-shaped, type-safe fullstack starter: Astro shell with React islands, a Hono backend serving all API logic, Drizzle ORM on Postgres, Better-Auth, Cloudflare R2 storage, Resend email, and Upstash rate limiting. One codebase deploys to Node/VPS, Vercel, and Cloudflare Workers via `DEPLOY_TARGET`.

## Features

- Type-safe API: Hono `AppType` consumed with `hc<AppType>` — client and server can never drift.
- Auth: email/password with verification, password reset, Google/GitHub OAuth, sign-in/sign-up forms, session-aware UI, and a fail-closed dashboard guard. Two-factor is wired server-side; the TOTP enrollment UI is not built yet.
- Demo domain: deletable `items` CRUD plus `files` upload flow (R2 presigned PUT + confirm).
- Storage: R2 via S3-compatible API on Node/Vercel; memory provider when R2 is unconfigured. Confirm verifies the object exists before marking a file uploaded.
- Email: Resend + React Email templates (welcome, verify, reset, two-factor enabled).
- Hardening: fixed middleware order, origin verification, CORS allowlist, single pre-auth sliding-window rate limit (Upstash, IP-keyed; `RATE_LIMIT_AUTH`/`RATE_LIMIT_SENSITIVE` reserved), normalized error envelope with `fieldErrors`, request logging with Pino.
- Testing: Vitest unit suite, Playwright E2E (always headless), axe accessibility spec.
- CI: static, unit, E2E, matrix build, audit, container scan, and Lighthouse jobs.
- AI context layer: `AGENTS.md` / `CLAUDE.md` / `.cursorrules`, OpenCode agents, skills, commands, and a codegraph skill.

## Tech Stack

| Layer    | Technology                                            |
| -------- | ----------------------------------------------------- |
| Shell    | Astro 7 (`output: "server"`)                          |
| UI       | React 19 islands, Tailwind CSS 4                      |
| API      | Hono 4.13 (`/api/[...all]` → Hono app)                |
| DB       | Drizzle ORM 0.45 + Drizzle Kit, Postgres 16           |
| Auth     | Better-Auth 1.7 (Drizzle adapter, 2FA plugin)         |
| Storage  | Cloudflare R2 (`@aws-sdk/client-s3` v3 presigned PUT) |
| Email    | Resend 6 + React Email                                |
| Limits   | Upstash Ratelimit + Redis                             |
| Env      | `@t3-oss/env-core` (separate server/client schemas)   |
| Logging  | Pino 10                                               |
| Data     | TanStack Query 5 (server state), Zustand 5 (UI state) |
| Tests    | Vitest 5, Playwright 1.63, axe-core                   |
| Tooling  | Biome, Husky, Docker, GitHub Actions                  |
| Runtime  | Node >= 20, pnpm (every tool is also npx-runnable)    |

## Quick Start

Prerequisites: Node >= 20, pnpm, Docker (for local Postgres).

```sh
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:4321`. The seed creates user `test@example.com` with 20 sample items.

Useful follow-ups:

```sh
pnpm db:studio    # inspect the database
pnpm lint         # biome check
pnpm typecheck    # astro sync && tsc --noEmit
pnpm test         # vitest run
pnpm test:e2e     # playwright (headless)
```

See [docs/getting-started.md](docs/getting-started.md) for the full walkthrough and [docs/troubleshooting.md](docs/troubleshooting.md) when something breaks.

## Deploy Overview

`DEPLOY_TARGET` selects the Astro adapter and the platform DB/storage wiring. Runtime-specific code lives only under `src/server/platform/`; Hono core stays runtime-agnostic.

| Target     | Adapter              | Command                  | Notes                                              |
| ---------- | -------------------- | ------------------------ | -------------------------------------------------- |
| `node`     | `@astrojs/node`      | `pnpm build:node`        | Default and fully supported. Standalone server, Docker image included. |
| `vercel`   | `@astrojs/vercel`    | `pnpm build:vercel`      | Supported. Serverless; build command preset in `vercel.json`. Build the artifact on Linux/CI (Windows hits an EPERM symlink step). |
| `cloudflare` | `@astrojs/cloudflare` | `pnpm build:cloudflare` | Compiles today, runtime not yet verified. Needs a real Hyperdrive ID, an R2 bucket, and binding→connection-string threading (TODO). |

Per-target guides: [Node](docs/deployment-node.md), [Vercel](docs/deployment-vercel.md), [Cloudflare](docs/deployment-cloudflare.md).

## Project Structure

```text
src/
  pages/                 # Astro routes (index, dashboard, login, signup)
  pages/api/[...all].ts  # delegates every /api/* request to the Hono app
  layouts/ components/   # Astro shell and static UI
  islands/               # React islands (ItemsDashboard, Uploader, AuthButtons)
  features/              # client feature slices (api, hooks, store, components)
  lib/                   # api-client (hc<AppType>), query-client, utils
  server/
    index.ts             # Hono app, apiRoutes chain, AppType
    routes/              # health, me, items, storage
    middleware/          # logger, headers, cors, origin, rate-limit, auth, error, validation
    core/                # env, db, schema, logger
    auth/                # Better-Auth options + hooks
    email/               # Resend mailer + React Email templates
    platform/            # runtime-specific DB + storage (only place for these)
drizzle/                 # migrations + seed (test@example.com + 20 items)
scripts/                 # db-reset
tests/                   # unit/** (vitest), e2e/** (playwright, headless always)
.opencode/               # agents, skills, commands
docs/                    # the 13 guides
```

## Which Preset Fits Your Project?

This boilerplate ships batteries included, but you rarely need all of it. Start from the questionnaire and trim table in [docs/presets.md](docs/presets.md): portfolio/landing, simple game or interactive site, SaaS MVP (the default shape), large team app, or fully static site — each with the exact files to keep, trim, or extend.

See [docs/architecture.md](docs/architecture.md) for the full picture, including the `apiRoutes` invariant: add every future Hono route to the `apiRoutes` chain in `src/server/index.ts`, never directly on the basePath app, or RPC types silently diverge.

## Scripts Reference

Every script exists in `package.json`. Run via `pnpm <script>` (or `npx <underlying tool>`).

| Script           | Command                                             |
| ---------------- | --------------------------------------------------- |
| `dev`            | `astro dev`                                         |
| `build`          | `astro build`                                       |
| `preview`        | `astro preview`                                     |
| `build:node`     | `cross-env DEPLOY_TARGET=node astro build`          |
| `build:vercel`   | `cross-env DEPLOY_TARGET=vercel astro build`        |
| `build:cloudflare` | `cross-env DEPLOY_TARGET=cloudflare astro build`  |
| `db:generate`    | `drizzle-kit generate`                              |
| `db:migrate`     | `drizzle-kit migrate`                               |
| `db:push`        | `drizzle-kit push`                                  |
| `db:seed`        | `tsx drizzle/seed.ts`                               |
| `db:reset`       | `tsx scripts/db-reset.ts`                           |
| `db:studio`      | `drizzle-kit studio`                                |
| `docker:up`      | `docker compose -f docker/compose.yml up -d`        |
| `docker:down`    | `docker compose -f docker/compose.yml down`         |
| `lint`           | `biome check .`                                     |
| `format`         | `biome check --write .`                             |
| `typecheck`      | `astro sync && tsc --noEmit`                        |
| `test`           | `vitest run`                                        |
| `test:watch`     | `vitest`                                            |
| `test:e2e`       | `playwright test`                                   |
| `test:a11y`      | `playwright test tests/e2e/a11y.spec.ts`            |
| `commitlint`     | `commitlint --from origin/main --to HEAD`           |
| `release:patch`  | `npm version patch -m "chore(release): v%s"`        |
| `release:minor`  | `npm version minor -m "chore(release): v%s"`        |
| `release:major`  | `npm version major -m "chore(release): v%s"`        |
| `prepare`        | `husky`                                             |

Notes:

- Typecheck uses `astro sync` because `astro check` requires TS ≤ 6 and this repo uses TS 7.
- E2E is headless always (`headless: true` in `playwright.config.ts`); `--headed` is debug-only.
- Git hooks: pre-commit runs `gitleaks protect --staged` when gitleaks is on PATH, then lint-staged (Biome); pre-push runs `tsc --noEmit` and `vitest run`.

## AI Context & Agents

- `AGENTS.md` is canonical — architecture, commands, coding and security rules, commit convention, release flow, agent playbooks, and decision records. `CLAUDE.md` and `.cursorrules` point at it with a short summary rather than duplicating it.
- `.opencode/agent/` holds `architect`, `backend`, `frontend`, `reviewer`, `security`, and `guide` subagents.
- `.opencode/skill/` holds 21 repo skills (Hono RPC, Drizzle, Better-Auth, R2 presign, Upstash, semantic commits, codegraph, and more).
- `.opencode/command/` holds `/db-migrate`, `/review`, `/new-island`, `/deploy`, `/index-code`, `/commit`, `/release`.
- `.agents/skills/` holds 13 taste-skills pinned by `skills-lock.json`.
- The `guide` subagent answers how-to questions from these docs.

## Commits & Releases

Conventional Commits (`type(scope): subject`) enforced by commitlint in the `commit-msg` hook. Versioning is semver derived from commit types; releases update `CHANGELOG.md` then run `pnpm release:*`. See [CONTRIBUTING.md](CONTRIBUTING.md) and the Commit Convention section of `AGENTS.md`.

See [docs/ai-agents.md](docs/ai-agents.md).

## Testing

Four layers: static (Biome + `tsc`), unit (Vitest), E2E (Playwright, headless), and accessibility (axe spec). Details, speed rules, local QA commands, and the CI graph live in [docs/testing.md](docs/testing.md).

## Security

Threat model, reporting process, and hardening defaults are in [SECURITY.md](SECURITY.md) and [docs/security.md](docs/security.md). Never commit `.env` or secrets; gitleaks guards the pre-commit hook when installed.

## Contributing

Trunk-based flow, conventional commits, and the test/lint gate are described in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT.
