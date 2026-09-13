# Database

One Drizzle Postgres schema for all deploy targets (`src/server/core/schema.ts`). Only driver selection lives in platform code (`src/server/platform/db.ts`); queries everywhere else use the shared `DrizzleDb` type from `src/server/core/db.ts`.

## Schema Relations

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ accounts : has
  users ||--o{ items : owns
  users ||--o{ files : owns
  users ||--o{ two_factor : has

  users {
    uuid id PK
    text email UK
    text name
    boolean emailVerified
    role role
  }
  sessions {
    uuid id PK
    uuid userId FK
    text token UK
    timestamptz expiresAt
  }
  accounts {
    uuid id PK
    uuid userId FK
    text providerId
    text accountId
  }
  items {
    uuid id PK
    uuid userId FK
    text title
    text description
    item_status status
    timestamptz deletedAt
  }
  files {
    uuid id PK
    uuid userId FK
    text key UK
    text mime
    int size
    file_status status
  }
```

Tables: `users`, `sessions`, `accounts` (OAuth/password links), `two_factor`, `verification` (Better-Auth), plus `items` (soft-deletable via `deletedAt`, indexed on `userId + createdAt`) and `files` (unique `key`). Enums: `role` (`user`, `admin`), `item_status` (`todo`, `in_progress`, `done`), `file_status` (`pending`, `uploaded`).

## Migrations

`drizzle.config.ts`: schema `./src/server/core/schema.ts`, output `./drizzle/migrations`, dialect `postgresql`.

| Task                        | Command               |
| --------------------------- | --------------------- |
| Generate from schema change | `pnpm db:generate`    |
| Apply pending migrations    | `pnpm db:migrate`     |
| Fast sync, dev only         | `pnpm db:push`        |
| Inspect data                | `pnpm db:studio`      |
| Reset + reseed              | `pnpm db:reset`       |

The `/db-migrate` command wraps the safe flow. Never hand-edit applied migrations; always `db:generate` a new one.

## Seed

`pnpm db:seed` runs `tsx drizzle/seed.ts`: upserts `test@example.com` (`Test User`) and inserts 20 items cycling `todo` / `in_progress` / `done`. Re-running is safe for the user row (`onConflictDoNothing`) but appends another 20 items.

## Platform Wiring

- Node/Vercel: `getDb()` — a cached `postgres-js` client over `DATABASE_URL` (pool `max: 10`).
- Cloudflare: `db()` in `src/server/platform/db.ts` prefers the Hyperdrive connection string (`__HYPERDRIVE__` binding, else `HYPERDRIVE_CONNECTION_STRING`) with a single-connection client (`max: 1, prepare: false`), falling back to `getDb()`. See [deployment-cloudflare](deployment-cloudflare.md).

All queries are Drizzle parameterized builders — never string-built SQL.
