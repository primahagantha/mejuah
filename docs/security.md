# Security

Defense in depth: fixed middleware order, allowlisted origins, single sliding-window rate limit (Upstash, keyed by user ID when authed else IP, limit from `RATE_LIMIT_ANON`; `RATE_LIMIT_AUTH`/`RATE_LIMIT_SENSITIVE` reserved for future tiers), session auth, validated write paths, and a single error envelope that never leaks internals.

## Middleware Order (Fixed)

`requestLogger → headers → cors → origin → rateLimit → (auth on routes) → route → notFound/onError`. Do not reorder — each layer assumes the ones before it ran (e.g. rate-limit keys and CORS decisions depend on earlier headers).

## Layers

- **Secure headers** (`headersMiddleware`) on every request.
- **CORS** allowlist from `CORS_ORIGINS` (comma-separated, parsed to `corsOrigins`).
- **Origin verification** (`originMiddleware`): safe methods (`GET`/`HEAD`/`OPTIONS`) pass; other methods with an `Origin` header must match the allowlist or get `403 FORBIDDEN`.
- **Rate limiting** (`rateLimitMiddleware`, Upstash sliding window per minute): single limiter with limit from `RATE_LIMIT_ANON` (default 60), keyed `user:<id>:<path>` when authenticated else `ip:<ip>:<path>` (`RATE_LIMIT_AUTH`/`RATE_LIMIT_SENSITIVE` are validated but reserved for future tiers). When Upstash env is absent the middleware is a pass-through; exceeded limits return `429 RATE_LIMITED` with `retry-after`.
- **Auth**: `requireAuth` (401 when no session), `requireAdmin` (403 unless `role === "admin"`). See [authentication](authentication.md).

## Validation

Every write path is Zod-validated, and every `zValidator(...)` uses the shared `validationHook` from `src/server/middleware/validation.ts`, so 400s carry the normalized envelope with joined `path: message` detail. Queries use Drizzle parameterized builders only.

## Error Envelope

All API errors look like `{ error: { code, message, requestId, fieldErrors? } }` with codes `VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | RATE_LIMITED | INTERNAL`. `requestId` comes from the logger middleware and is echoed by `jsonError`. The generic handler maps `HTTPException` statuses to codes and collapses everything else to `INTERNAL` without detail.

## Secrets

- Server env is validated by `@t3-oss/env-core` with separate `server`/`client` schemas (`PUBLIC_` prefix). Never import server env into client code.
- Never commit `.env` or secrets (`.gitignore` covers `.env` and `.env.*` except `.env.example`). Gitleaks (`gitleaks protect --staged`) runs in pre-commit when installed, and the `audit` CI job runs the gitleaks action plus `npm audit`.
- `BETTER_AUTH_SECRET` must be ≥ 32 chars; OAuth and Resend keys stay server-side.

## Reporting

See [SECURITY.md](../SECURITY.md) for how to report a vulnerability and what the threat model covers.
