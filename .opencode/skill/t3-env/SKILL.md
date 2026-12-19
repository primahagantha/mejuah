---

name: t3-env
description: Type-safe env with separate server and client schemas. Use when adding any env var.
---

# t3-env

- Single source: `src/server/core/env.ts` (`createEnv` from `@t3-oss/env-core`, `runtimeEnv: process.env`, `emptyStringAsUndefined: true`).
- `server`: `DEPLOY_TARGET`, `APP_URL`, `CORS_ORIGINS`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, OAuth, R2, `UPLOAD_MAX_BYTES`/`UPLOAD_ALLOWED_MIME`, `RESEND_API_KEY`/`EMAIL_FROM`, Upstash, `RATE_LIMIT_*`, `LOG_LEVEL`, `SENTRY_DSN`.
- `client` (prefix `PUBLIC_`, only `PUBLIC_APP_NAME` today): safe for the bundle. Server secrets must never reach client code — import `env` only from `src/server/`.
- Add the var to `.env.example`, the Zod schema, and the target's hosting config (`docker/compose.yml`, `vercel.json`, `wrangler.jsonc`) together.
