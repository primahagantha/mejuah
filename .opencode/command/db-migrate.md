---
description: Generate, apply, and seed Drizzle Postgres migrations for this boilerplate.
---

# /db-migrate

Run from the repo root (`D:\production\boilerplate`):

1. `pnpm db:generate` (`drizzle-kit generate` — snapshot `src/server/core/schema.ts` into `drizzle/`).
2. `pnpm db:migrate` (`drizzle-kit migrate` — apply `drizzle/` migrations via `drizzle.config.ts`).
3. `pnpm db:seed` (`tsx drizzle/seed.ts` — load demo data).
4. Verify with `pnpm db:studio` (`drizzle-kit studio`) or `pnpm test` (`vitest run`).

Local Postgres first: `pnpm docker:up` (`docker compose -f docker/compose.yml up -d`). To wipe and restart: `pnpm db:reset` (`tsx scripts/db-reset.ts`). Never hand-edit applied migrations; add a new one.
