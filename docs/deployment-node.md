# Deployment — Node / VPS / Docker

Default target (`DEPLOY_TARGET=node`). A standalone Astro server (`@astrojs/node`, `mode: "standalone"`) running `node ./dist/server/entry.mjs`, with Postgres alongside via Docker Compose.

## Build and Run

```sh
pnpm build:node
node ./dist/server/entry.mjs
```

`docker/compose.yml` defines two services: `db` (`postgres:16-alpine`, healthy-checked with `pg_isready`) and `app` (built from `docker/Dockerfile`, port `4321:4321`, waits on `db` healthy, reads `../.env` with `DATABASE_URL` pointed at `db`).

```sh
pnpm docker:up     # start db (+ app shape)
pnpm db:migrate    # apply migrations (DATABASE_URL must point at the db)
pnpm docker:down   # stop everything
```

The multi-stage `docker/Dockerfile` (deps → build with `ENV DEPLOY_TARGET=node` → minimal runtime as non-root `app`) is also what the `container` CI job builds and scans with Trivy (`HIGH,CRITICAL` fail the job).

## Environment

Same vars as local dev plus production values: `APP_URL` and `CORS_ORIGINS` set to the public origin, a real `DATABASE_URL`, `BETTER_AUTH_SECRET` (≥ 32 chars), and — when enabling them — R2, Resend (`RESEND_API_KEY`, `EMAIL_FROM`), and Upstash (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) settings. Without Upstash vars, rate limiting is a pass-through; without R2 vars, storage runs in `memory` mode.

## Checklist

- `APP_URL` / `CORS_ORIGINS` match the public origin, or browsers get `403 Origin not allowed` on writes.
- Migrations applied (`pnpm db:migrate`) before first traffic.
- `.env` mounted, never baked into the image.
- Health probe: `GET /api/health`.
