# Getting Started

From zero to a running app with seeded data.

## Prerequisites

- Node >= 20 (`engines` in `package.json`).
- pnpm. Every tool is also npx-runnable, so `npx <tool>` works as a fallback.
- Docker, for the local Postgres 16 service in `docker/compose.yml`.

## Steps

```sh
pnpm install
cp .env.example .env
pnpm docker:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open `http://localhost:4321` (the default `APP_URL`).

## What Each Step Does

1. `pnpm install` — installs dependencies (CI uses `pnpm install --frozen-lockfile || npm install`).
2. `cp .env.example .env` — copies the documented env template. Required values for local dev: `DATABASE_URL`, `BETTER_AUTH_SECRET` (≥ 32 chars), `APP_URL`, `CORS_ORIGINS`. See [architecture](architecture.md) for the env rules.
3. `pnpm docker:up` — starts Postgres (`postgres:16-alpine`) plus the app service shape from `docker/compose.yml`. Needs only the `db` service for local dev.
4. `pnpm db:migrate` — applies `drizzle/migrations/` via `drizzle-kit migrate` (`drizzle.config.ts` points at `./src/server/core/schema.ts`).
5. `pnpm db:seed` — runs `tsx drizzle/seed.ts`: creates `test@example.com` and 20 sample items.
6. `pnpm dev` — `astro dev`, the local server on port 4321.

## Day-to-Day Commands

| Task                        | Command                                         |
| --------------------------- | ----------------------------------------------- |
| Dev server                  | `pnpm dev`                                      |
| Inspect data                | `pnpm db:studio`                                |
| New migration               | `pnpm db:generate` then `pnpm db:migrate`       |
| Fast schema sync (dev only) | `pnpm db:push`                                  |
| Reset + reseed              | `pnpm db:reset` (`tsx scripts/db-reset.ts`)     |
| Lint / format               | `pnpm lint` / `pnpm format`                     |
| Types                       | `pnpm typecheck` (`astro sync && tsc --noEmit`) |
| Unit tests                  | `pnpm test` / `pnpm test:watch`                 |
| E2E (headless)              | `pnpm test:e2e`                                 |
| Accessibility               | `pnpm test:a11y`                                |

## Next Steps

- [Architecture](architecture.md) — how the pieces fit and the `apiRoutes` invariant.
- [Authentication](authentication.md) — sign up, log in, sessions.
- [Database](database.md) — schema, migrations, seed.
- [Troubleshooting](troubleshooting.md) — when a step above fails.
