# Deployment — Cloudflare Workers

Workers target (`DEPLOY_TARGET=cloudflare`, `@astrojs/cloudflare` adapter, `nodejs_compat` flag). Postgres is reached through Hyperdrive; uploads use the R2 binding.

> **Support status.** `pnpm build:cloudflare` compiles and is checked in CI, but the Workers **runtime path is not yet verified end to end**. `node` and `vercel` are the fully supported v1 targets. Before this target is production-ready you must finish the items under [Remaining manual work](#remaining-manual-work) — most importantly threading the Hyperdrive binding into the DB connection string. `src/server/platform/db.ts` currently resolves Hyperdrive from `globalThis.__HYPERDRIVE__` / `HYPERDRIVE_CONNECTION_STRING` and falls back to `DATABASE_URL`; a real Workers request supplies the binding on `env`, so that plumbing is still a TODO.

## Bindings (`wrangler.jsonc`)

```jsonc
{
  "r2_buckets": [{ "binding": "R2_BUCKET", "bucket_name": "boilerplate-uploads" }],
  "hyperdrive": [{ "binding": "HYPERDRIVE", "id": "local-hyperdrive" }]
}
```

- **Hyperdrive binding placeholder.** `id: "local-hyperdrive"` is a local placeholder, not a real Hyperdrive ID. Create one (`npx wrangler hyperdrive create <name> --connection-string "<postgres-url>"`) and replace the `id` with the returned ID before deploying.
- **R2 binding.** `R2_BUCKET` maps to the `boilerplate-uploads` bucket; create it (`npx wrangler r2 bucket create boilerplate-uploads`) if it does not exist.

`src/server/platform/db.ts` reads the Hyperdrive connection string from the `__HYPERDRIVE__` binding (falling back to `HYPERDRIVE_CONNECTION_STRING`, then to plain `DATABASE_URL`) with a single-connection client (`max: 1, prepare: false`) suited to Workers.

## Deploy Steps

```sh
pnpm build:cloudflare
npx wrangler deploy
```

1. `npx wrangler login` (first time).
2. Replace the Hyperdrive placeholder `id` and create the R2 bucket (above).
3. Set secrets — never commit them: `npx wrangler secret put BETTER_AUTH_SECRET`, plus `DATABASE_URL` (if not via Hyperdrive string), `RESEND_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, R2 keys as needed.
4. Set plain vars (`APP_URL`, `CORS_ORIGINS`, `DEPLOY_TARGET=cloudflare`, rate-limit tiers) in `wrangler.jsonc` `vars` or the dashboard.
5. Apply migrations against the Hyperdrive-backed DB, then deploy and verify `GET /api/health`.

The `build` CI job compiles this target on every push/PR, but `wrangler deploy` itself is manual.

## Remaining manual work

- **Thread the Hyperdrive binding into the DB connection (TODO, blocking).** Pass the Workers `env.HYPERDRIVE.connectionString` into the request context and have `src/server/platform/db.ts` read it, instead of relying on the `globalThis` / env-var fallback.
- **Verify Node-only libraries under `workerd`.** `pino` (`src/server/core/logger.ts`), `postgres` (`src/server/core/db.ts`), and the AWS S3 client (`src/server/platform/storage.ts`) are imported on the request path. They build, but confirm each runs on Workers or swap in a native/injected implementation (for example the `R2Bucket` binding instead of the S3 client).
- Creating/replacing the Hyperdrive ID (placeholder checked in on purpose for local shape).
- Creating the R2 bucket and any custom domain for `R2_PUBLIC_URL`.
- `wrangler secret put` for every secret (Workers have no `.env` file).
- Running `drizzle-kit migrate` against the production DB.
- DNS / custom domain and observability routing (the config enables `observability`).

## Constraints

Hono core must stay free of Node-only APIs — runtime-specific code lives under `src/server/platform/` only. The pool size rule (`max: 1` on Cloudflare, `10` elsewhere in `src/server/core/db.ts`) is load-bearing; do not raise it on Workers.
