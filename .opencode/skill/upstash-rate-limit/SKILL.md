---

name: upstash-rate-limit
description: Upstash sliding-window rate limiting tiers. Use when adding limits or handling 429s.
---

# Upstash Rate Limit

- Middleware: `src/server/middleware/rate-limit.ts`, fixed in the pipeline before auth. Key via `deriveKey`: `user:<id>:<path>` when authed, `ip:<ip>:<path>` otherwise.
- Budgets in `src/server/core/env.ts`: `RATE_LIMIT_ANON` (60/min default), `RATE_LIMIT_AUTH` (300/min), `RATE_LIMIT_SENSITIVE` (10/min). Sliding window (`Ratelimit.slidingWindow(..., "1 m")`).
- Missing `UPSTASH_REDIS_REST_URL`/`TOKEN` bypasses limiting (local/dev) — production must set both. Exceeded quota returns `{ error: { code: "RATE_LIMITED", ... } }` 429 with `retry-after` and `x-ratelimit-remaining` headers.
- Apply the sensitive tier to auth/email/upload endpoints.
