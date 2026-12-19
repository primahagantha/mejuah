<div align="center">

<img src="docs/images/logo.jpg" alt="Mejuah Boilerplate logo" width="88" height="88" />

# Mejuah Boilerplate

An Astro 7 and Hono RPC starter for teams that want static public pages and a typed backend on Postgres.

Named after _mejuah-juah_, a Karo greeting from North Sumatra wishing health and resilience.

[![License: MIT](https://img.shields.io/badge/license-MIT-9E1B32?style=flat-square)](LICENSE)
[![Astro 7.5](https://img.shields.io/badge/Astro-7.5-FF5D01?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![React 19](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Hono 4.13](https://img.shields.io/badge/Hono-4.13-E36002?style=flat-square&logo=hono&logoColor=white)](https://hono.dev)
[![Drizzle 0.45](https://img.shields.io/badge/Drizzle-0.45-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team)
[![Better-Auth 1.7](https://img.shields.io/badge/Better--Auth-1.7.31-141210?style=flat-square)](https://better-auth.com)
[![TypeScript 7.1](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

[Quick start](#quick-start) · [What is inside](#what-is-inside) · [Presets](docs/presets.md) · [Architecture](docs/architecture.md) · [Security](docs/security.md)

![Mejuah Boilerplate landing page](docs/images/landing.png)

</div>

---

## Why this exists

Most open-source Astro starters stop at marketing pages. Most fullstack SaaS starters assume Next.js and a monorepo. Mejuah puts Astro 7.5 islands on the front and a Hono RPC API behind `/api/[...all]`, so public routes ship minimal JavaScript (`AuthButtons` is 0.5 KB gzipped) while client code shares `AppType` with the server.

You can run the starter without R2, Resend, Upstash, or billing accounts. Storage falls back to memory, rate limiting passes through, email skips plaintext token logs in production, and OAuth buttons stay hidden until credentials are set.

## Quick start

Scaffold a new project via npm/pnpm/npx (once `create-mejuah` is published to npm):

```sh
npm create mejuah@latest
# or
pnpm create mejuah
# or
npx create-mejuah my-app --target node --billing stripe --orgs true
```

Or clone and run locally (requires Node 20 or newer, pnpm, and Docker for local Postgres):

```sh
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:4321`. Sign up, open `/dashboard`, create an item, upload a file, and enable two-factor authentication.

To run the local scaffold CLI inside this repo:

```sh
pnpm create-app
```

`drizzle/seed.ts` refuses to run when `NODE_ENV=production` and skips duplicate inserts on repeat runs. `scripts/db-reset.ts` requires `--force`.

## What is inside

| Layer         | Technology                                                                 | Location                                                             |
| :------------ | :------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| Shell         | Astro 7.5 (`output: "server"`, static pages prerendered)                   | `src/pages/`, `src/layouts/`, `src/components/`, `src/middleware.ts` |
| UI            | React 19.3 islands and Tailwind 4.3 with dark mode toggle                  | `src/styles/global.css`, `src/islands/`                              |
| API           | Hono 4.13 typed via `hc<AppType>`                                          | `src/server/index.ts`, `src/server/routes/`                          |
| Database      | Drizzle ORM 0.45 and Postgres 16                                           | `src/server/core/schema.ts`, `drizzle/`                              |
| Auth          | Better-Auth 1.7.31 (email/password, OAuth, TOTP 2FA)                       | `src/server/auth/`                                                   |
| Billing       | Optional Stripe, Midtrans, and Xendit with webhook verification            | `src/server/billing/`, `src/server/routes/billing.ts`                |
| Orgs and RBAC | Optional `organizations` and `memberships` (`owner`, `admin`, `member`)    | `src/server/middleware/rbac.ts`, `src/server/routes/orgs.ts`         |
| Storage       | Cloudflare R2 presigned PUT with `head()` metadata checks                  | `src/server/platform/storage.ts`, `src/server/routes/storage.ts`     |
| Email         | Resend 6 singleton client and React Email templates                        | `src/server/email/`                                                  |
| Rate limits   | Upstash sliding-window limiter with trusted IP and UUID path normalization | `src/server/middleware/rate-limit.ts`                                |
| Env           | `@t3-oss/env-core` schema (server and public client split)                 | `src/server/core/env.ts`                                             |
| State         | TanStack Query 5 and Zustand 5                                             | `src/features/items/`                                                |
| Quality       | Biome 2.6, Vitest 5.1, Playwright 1.63, axe-core                           | `tests/` (21 unit files / 56 tests, headless E2E)                    |

## Request flow

```mermaid
flowchart LR
    B[Browser] --> A[Astro pages + islands]
    A -->|"/api/*"| H[Hono app]
    H --> MW["logger -> headers -> cors -> origin -> bodyLimit -> rate-limit"]
    MW --> R[apiRoutes chain]
    R --> Auth{Better-Auth session}
    Auth --> DB[(Drizzle / Postgres)]
    R --> S3[R2 presigned PUT]
    R --> M[Resend email]
    R --> Pay[Stripe / Midtrans / Xendit]
    A --> S[Static prerendered pages]
```

Keep the middleware order unchanged, and register every new Hono route on the `apiRoutes` chain in `src/server/index.ts`.

## Deploy targets

| Target       | Adapter               | Command                 | Status                                                                                                                         |
| :----------- | :-------------------- | :---------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `node`       | `@astrojs/node`       | `pnpm build:node`       | Supported (multi-stage non-root Docker image included)                                                                         |
| `vercel`     | `@astrojs/vercel`     | `pnpm build:vercel`     | Supported (build on Linux or CI; Windows hits symlink `EPERM`)                                                                 |
| `cloudflare` | `@astrojs/cloudflare` | `pnpm build:cloudflare` | Compiles cleanly on v15 (`wrangler.jsonc` removed); add `cloudflare.config.ts` with real Hyperdrive ID and verify live runtime |

Guides: [Node](docs/deployment-node.md) · [Vercel](docs/deployment-vercel.md) · [Cloudflare](docs/deployment-cloudflare.md).

Static prerendered pages bypass `src/middleware.ts` on `@astrojs/node`, so security headers are mirrored in `vercel.json` and `public/_headers`.

## Commands

```sh
pnpm dev                  # local dev server
pnpm build:node           # production Node build (also build:vercel, build:cloudflare)
pnpm create-app           # interactive scaffold CLI
pnpm lint                 # biome check .
pnpm format               # biome check --write .
pnpm typecheck            # astro sync && tsc --noEmit (astro check needs TS <= 6)
pnpm test                 # vitest run (56 unit/component tests)
pnpm test:e2e             # playwright test (headless)
E2E_AUTH=1 pnpm test:e2e  # include full authenticated CRUD/upload/2FA/dashboard a11y spec
pnpm test:a11y            # axe-core accessibility spec
pnpm db:generate          # generate Drizzle migration
pnpm db:migrate           # apply migrations
pnpm db:seed              # idempotent dev seed (blocked in production)
pnpm db:reset -- --force  # wipe, migrate, and re-seed locally
```

## Presets and AI context

See [docs/presets.md](docs/presets.md) to trim auth, storage, or the API when you only need a landing page or static site.

[`AGENTS.md`](AGENTS.md) is kept under 5 KB so coding agents read every invariant without truncation. `CLAUDE.md` and `.cursorrules` point to it. Run `codegraph init` after large refactors if you use codegraph indexing.

## Contributing and security

Open pull requests against `master` using Conventional Commits (`pnpm commitlint` checks `origin/master..HEAD`). Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 Prima Hagantha.
