# Architecture

Astro is the shell and SSR layer. Hono owns all backend logic. React islands hold interactive UI. A `platform/` abstraction swaps the DB driver and storage implementation by `DEPLOY_TARGET` while one Drizzle Postgres schema serves every target.

## Runtime Topology

```mermaid
flowchart TB
  Browser --> Astro["Astro SSR shell<br/>(pages, layouts, components)"]
  Astro --> Islands["React islands<br/>(ItemsDashboard, Uploader, AuthButtons)"]
  Islands --> RPC["hc-AppType- RPC client<br/>(src/lib/api-client.ts)"]
  RPC --> Handler["pages/api/...all.ts<br/>delegates to Hono app"]
  Handler --> Hono["Hono app (src/server/index.ts)<br/>middleware chain + apiRoutes"]
  Hono --> Auth["Better-Auth handler<br/>(/api/auth/*)"]
  Hono --> Routes["routes: health, me, items, storage"]
  Routes --> Platform["platform/ (db, storage)<br/>swaps by DEPLOY_TARGET"]
  Platform --> Node[("Postgres<br/>node / vercel")]
  Platform --> CF[("Hyperdrive + R2<br/>cloudflare")]
  Routes --> Email["Resend mailer"]
```

## Request Flow

`src/pages/api/[...all].ts` forwards every `/api/*` request to `app.fetch(request)`. The app in `src/server/index.ts` applies middleware in fixed order, then routes:

1. `requestLogger` → `headersMiddleware` → `corsMiddleware` → `originMiddleware` → `rateLimitMiddleware`.
2. `apiRoutes` chain (`/health`, `/items`, `/storage`, `/me`).
3. `/auth/*` on the same app is the Better-Auth handler (`auth.handler`), not part of `apiRoutes`.
4. `notFound` / `onError` produce the normalized error envelope.

Do not reorder middleware. See [security](security.md).

## The `apiRoutes` Invariant

All future Hono routes MUST be added to the `apiRoutes` chain in `src/server/index.ts`, never directly on the basePath app. `AppType` is `typeof apiRoutes`, so routes added elsewhere are served but invisible to `hc<AppType>` — the types silently diverge from reality.

## Bounded Contexts

`core` (env, db, schema, logger), `auth`, `storage`, `items`, `email`. Client mirrors this: `src/features/` holds feature slices (api, hooks, store, components); `src/islands/` holds mounted React roots; `src/components/` holds Astro/static UI.

## Env Separation

`src/server/core/env.ts` uses `@t3-oss/env-core` with a `server` schema and a `client` schema gated by the `PUBLIC_` prefix. Server secrets never reach the client bundle. `CORS_ORIGINS` is a comma-separated allowlist parsed into `corsOrigins`.

## Key Files

- `src/server/index.ts` — app, `apiRoutes`, `AppType`.
- `src/server/platform/` — the only place runtime-specific code lives.
- `src/lib/api-client.ts` — `hc<AppType>("/api", { init: { credentials: "include" } })`.
- `astro.config.mjs` — adapter selected by `DEPLOY_TARGET` (`node` default).
- `drizzle.config.ts` — schema `./src/server/core/schema.ts`, output `./drizzle/migrations`.
