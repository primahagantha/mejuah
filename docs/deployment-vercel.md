# Deployment — Vercel

Serverless target (`DEPLOY_TARGET=vercel`, `@astrojs/vercel` adapter).

## Configuration

`vercel.json` already presets the framework and build:

- `framework: "astro"`.
- `buildCommand: "npx cross-env DEPLOY_TARGET=vercel astro build"`.
- `installCommand: "npx pnpm install --frozen-lockfile"`.

The `build` CI job compiles this target on every push/PR (`DEPLOY_TARGET=vercel astro build` matrix entry), so breakage is caught before deploy.

## Steps

1. Import the repo in Vercel (framework auto-detected as Astro; `vercel.json` covers the build).
2. Set environment variables in the project settings: `DEPLOY_TARGET=vercel`, `APP_URL` (the `*.vercel.app` or custom domain), `CORS_ORIGINS` (same origin), `DATABASE_URL` (a hosted PostgresReachable from serverless — e.g. Neon/Supabase with pooling), `BETTER_AUTH_SECRET`, plus R2, Resend, and Upstash vars as needed.
3. Apply migrations against the hosted DB: `DATABASE_URL=<hosted> pnpm db:migrate` (or `npx drizzle-kit migrate`).
4. Deploy. Verify `GET /api/health` and one authenticated round-trip.

## Notes

- Use a pooled Postgres connection string; serverless functions open many short-lived connections.
- `UPLOAD_MAX_BYTES` still caps presigned uploads; the bytes flow browser → R2, not through the function.
- Preview deployments share the same build; point them at a staging DB via per-environment env vars.
