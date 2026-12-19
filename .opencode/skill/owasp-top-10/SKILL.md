---

name: owasp-top-10
description: OWASP Top 10 review checklist mapped to this boilerplate's controls. Use for security audits.
---

# OWASP Top 10 (this repo)

- Broken access control: every non-public route in `src/server/routes/` enforces Better-Auth session (`src/server/middleware/auth.ts`); default deny.
- Injection: Zod on every write path + `validationHook`; Drizzle parameterized queries only, never string-built SQL.
- Auth failures: `BETTER_AUTH_SECRET` (32+ chars), OAuth in `src/server/core/env.ts`, sensitive-tier rate limits on auth/email routes, `UNAUTHORIZED` envelope without oracle details.
- SSRF/file abuse: uploads via presigned R2 PUTs only (`src/server/platform/storage.ts` `assertAllowed`); no `..` keys, MIME + size enforced, never proxy bytes.
- Misconfig/exposure: headers (`src/server/middleware/headers.ts`), CORS allowlist + origin verify before routing, server env never in the client bundle, no `.env` commits, gitleaks on pre-commit.
- Logging: request IDs via `src/server/middleware/logger.ts` (Pino 10, `LOG_LEVEL`); errors return `requestId` without internals.
