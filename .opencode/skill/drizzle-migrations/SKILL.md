---

name: drizzle-migrations
description: Generate, apply, and seed Postgres migrations with Drizzle Kit. Use for any schema change.
---

# Drizzle Migrations

- Config: `drizzle.config.ts`; output: `drizzle/` (migrations + `seed.ts` run via `tsx drizzle/seed.ts`).
- Scripts: `pnpm db:generate` (`drizzle-kit generate`), `pnpm db:migrate` (`drizzle-kit migrate`), `pnpm db:push` (dev-only push), `pnpm db:seed`, `pnpm db:reset` (`tsx scripts/db-reset.ts`), `pnpm db:studio` (inspect).
- Local DB: `pnpm docker:up` (`docker compose -f docker/compose.yml up -d`) before migrating.
- Never hand-edit applied migrations — add a new one. Run `pnpm test` after migrating.
