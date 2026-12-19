# Security Policy

## Reporting a Vulnerability

Email the maintainers with `[SECURITY]` in the subject, including: affected version/commit, steps to reproduce, and impact. Do not open a public issue for suspected vulnerabilities. Expect an acknowledgment within 3 business days; fixes ship as soon as a safe patch is verified, with credit on request.

## Threat Model Summary

- **Trust boundary:** the browser is untrusted; everything behind `/api/*` re-authenticates via the Better-Auth session cookie. `requireAuth`/`requireAdmin` are the only authorization gates — every new route needs one.
- **Covered:** auth bypass, IDOR across users (items/files are always scoped by `userId`), injection (Drizzle parameterized queries only, Zod on every write path), CSRF-by-origin (origin verification + CORS allowlist), credential/secret leakage (server/client env split, gitleaks on commit and in CI), abuse (pre-auth sliding-window Upstash rate limit keyed by trusted IP + normalized route pattern, limit from `RATE_LIMIT_ANON`; `RATE_LIMIT_AUTH`/`RATE_LIMIT_SENSITIVE` reserved for future per-user tiers), HTML & API security headers (`src/middleware.ts` + Hono `secureHeaders`), container CVEs (Trivy gate on HIGH/CRITICAL).
- **Assumed:** Postgres, R2, Resend, and Upstash are trusted providers; transport is TLS-terminated by the host; the operator supplies a strong `BETTER_AUTH_SECRET` (≥ 32 chars) and keeps `.env` / Worker secrets out of version control.
- **Out of scope:** the `memory` storage provider (dev-only, non-persistent), seed data, and taste-skills in `.agents/skills/`.

## Hardening Defaults

Fixed middleware order, secure headers, origin allowlist, sliding-window rate limits, the normalized `{ error: { code, message, requestId } }` envelope, and non-root container runtime. Details: [docs/security.md](docs/security.md).
