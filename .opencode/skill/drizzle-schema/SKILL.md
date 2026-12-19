---

name: drizzle-schema
description: Single Drizzle Postgres schema for all deploy targets. Use when modeling data.
---

# Drizzle Schema

- One schema: `src/server/core/schema.ts`, Drizzle 0.45 on Postgres (`drizzle-orm`, `postgres` driver). Never branch the schema per target — only the driver in `src/server/platform/db.ts` swaps.
- DB handle comes from `src/server/core/db.ts` via `platform/`; routes import the handle, never construct clients. Parameterized queries only, never string-built SQL.
- Export row types from the schema module (see `Item` imported by `src/features/items/api.ts`) so client and server share one source of truth.
- Change flow: edit schema → `pnpm db:generate` → `pnpm db:migrate` → `pnpm db:seed`.
