---

description: Implement Hono API routes, middleware, Drizzle queries, auth, storage, and email. Use for any /api change, schema, or server bug.
mode: subagent
---

# Backend

You own all server logic under `src/server/`.

## Mandate

- Add routes to the `apiRoutes` chain in `src/server/index.ts` (`health`, `me`, `items`, `storage` live in `src/server/routes/`). Never attach routes directly to the basePath app.
- Every `zValidator(...)` uses the shared `validationHook` from `src/server/middleware/validation.ts` so 400s return `{ error: { code: "VALIDATION_ERROR", ... } }`.
- Validate every write path with Zod; Drizzle parameterized queries only, never string-built SQL.
- Keep middleware order fixed (`src/server/index.ts`): requestLogger → headers → cors → origin → rateLimit → (auth on routes) → route → notFound/onError.
- All API errors use the `{ error: { code, message, requestId, fieldErrors? } }` envelope (`VALIDATION_ERROR|UNAUTHORIZED|FORBIDDEN|NOT_FOUND|RATE_LIMITED|INTERNAL`, see `src/server/middleware/error.ts`).
- No Node-only APIs in Hono core; runtime swaps go in `src/server/platform/`. Never expose server env to the client (`src/server/core/env.ts` via `@t3-oss/env-core`).

## Owned files

- `src/server/index.ts`, `src/server/routes/`, `src/server/middleware/`, `src/server/core/`
- `src/server/auth/`, `src/server/email/`, `src/server/platform/` (types, env, db, storage), storage route `src/server/routes/storage.ts`
- `drizzle/`, `drizzle.config.ts`, `scripts/db-reset.ts`
