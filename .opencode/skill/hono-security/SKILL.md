---

name: hono-security
description: Fixed Hono middleware pipeline and error envelope. Use when touching middleware, CORS, origin, or errors.
---

# Hono Security Pipeline

- Order in `src/server/index.ts` is fixed: requestLogger → headers → cors → origin → rateLimit → (auth on routes) → route → notFound/onError. Do not reorder.
- Modules: `src/server/middleware/logger.ts`, `headers.ts`, `cors.ts` (allowlist from `APP_URL`, `CORS_ORIGINS`), `origin.ts` (verification before routing), `rate-limit.ts`, `auth.ts`, `error.ts`.
- All failures use `{ error: { code, message, requestId, fieldErrors? } }` with codes `VALIDATION_ERROR|UNAUTHORIZED|FORBIDDEN|NOT_FOUND|RATE_LIMITED|INTERNAL` (`jsonError` in `src/server/middleware/error.ts`). Never leak internals.
- Auth is per-route via Better-Auth session, not global middleware.
