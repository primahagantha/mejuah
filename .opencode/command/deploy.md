---

## description: Build this boilerplate for a deploy target (node, vercel, or cloudflare).

# /deploy <target>

`<target>` is one of `node` (default) | `vercel` | `cloudflare`, selected via `DEPLOY_TARGET`:

1. `pnpm build:node` (`cross-env DEPLOY_TARGET=node astro build`, `@astrojs/node`) — VPS/Docker; run with `docker/compose.yml`.
2. `pnpm build:vercel` (`cross-env DEPLOY_TARGET=vercel astro build`, `@astrojs/vercel`) — serverless; config in `vercel.json`.
3. `pnpm build:cloudflare` (`cross-env DEPLOY_TARGET=cloudflare astro build`, `@astrojs/cloudflare`) — Workers + Hyperdrive; config in `wrangler.jsonc`.

Before building: `pnpm lint`, `pnpm typecheck`, `pnpm test`. Required env comes from `.env.example` validated by `src/server/core/env.ts` (`APP_URL`, `CORS_ORIGINS`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, plus R2/Resend/Upstash keys per target). Platform swaps live only in `src/server/platform/`.
