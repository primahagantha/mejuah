# Troubleshooting

Symptoms first, causes second. Verify against the cited file before changing anything.

## Env Fails to Validate at Boot

`t3-oss/env-core` throws on import when required vars are missing or malformed. Check `.env` against `.env.example`: `APP_URL` and `DATABASE_URL` must be valid URLs, `BETTER_AUTH_SECRET` ≥ 32 chars, `CORS_ORIGINS` non-empty. Empty-string optional vars are treated as unset (`emptyStringAsUndefined: true`), which is fine.

## `403 Origin not allowed` on Writes

`originMiddleware` (`src/server/middleware/origin.ts`) rejects non-GET/HEAD/OPTIONS requests whose `Origin` is outside `CORS_ORIGINS`. Set `CORS_ORIGINS` to exactly the browser origin (comma-separated for several), including scheme and port.

## DB Connection Refused Locally

Postgres is not up or `DATABASE_URL` points elsewhere. Run `pnpm docker:up`, confirm port 5432, then `pnpm db:migrate`. The Compose `db` service uses `postgres/postgres/boilerplate`; the default `DATABASE_URL` in `.env.example` matches it.

## Migrations Out of Sync

Symptom: missing table/column errors at runtime. Fix: `pnpm db:generate` (after a schema edit) then `pnpm db:migrate`. Never hand-edit applied files in `drizzle/migrations/`. For a dirty local DB, `pnpm db:reset` wipes and reseeds (`test@example.com` + 20 items).

## Typecheck Mentions `astro check`

Do not use `astro check` — it requires TS ≤ 6 and this repo uses TS 7. The supported command is `pnpm typecheck` (`astro sync && tsc --noEmit`).

## E2E Tries to Open a Browser Window

Config mandates `headless: true`. If a headed window appears, someone passed `--headed` or flipped the config — revert to headless and use trace/screenshot artifacts (`trace: on-first-retry`, `screenshot: only-on-failure`) instead.

## Rate Limits Never / Always Trigger

Absent `UPSTASH_REDIS_REST_URL`/`TOKEN`, the middleware passes everything through (expected locally). If limits fire unexpectedly in staging, check the tier vars (`RATE_LIMIT_ANON=60`, `RATE_LIMIT_AUTH=300`, `RATE_LIMIT_SENSITIVE=10`) and that keys (`user:<id>:<path>` vs `ip:<ip>:<path>`) match the traffic shape.

## Uploads Return `memory://` URLs

`R2_ACCOUNT_ID` is unset, so storage runs in `memory` mode. Set the full R2 group (`R2_ACCOUNT_ID`, keys, `R2_BUCKET`) to get real presigned URLs. `VALIDATION_ERROR` on presign means MIME/size/key guards rejected the request — compare against `UPLOAD_ALLOWED_MIME` / `UPLOAD_MAX_BYTES`.

## Lighthouse CI Warns on Scores

`.lighthouserc.json` collects `/`, `/login`, and `/signup` with a single run (`numberOfRuns: 1`) and every assertion is `warn`-only, so a bad day cannot red the build — but it also cannot catch a regression. `/dashboard` is not audited. Tighten thresholds (prefer per-metric budgets for LCP/CLS/TBT/INP) only after scores are stable; see the `web-perf-lighthouse` skill for the workflow.
