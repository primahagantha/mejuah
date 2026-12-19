---

name: resend-email
description: Transactional email via Resend plus React Email templates. Use for auth and notification mail.
---

# Resend Email

- Sender: `src/server/email/index.ts` (Resend 6); templates in `src/server/email/templates/` (`welcome.tsx`, `verify-email.tsx`, `reset-password.tsx`, `two-factor-enabled.tsx`) via `@react-email/components`.
- Config: `RESEND_API_KEY` (absent in dev = log-and-skip) and `EMAIL_FROM` (default `noreply@example.com`) in `src/server/core/env.ts`.
- Auth flows (verify, reset, 2FA) trigger mail from `src/server/auth/`; keep links absolute via `APP_URL` and rate-limit sends with the sensitive tier.
- Never embed secrets in templates; test rendering in `tests/unit/` without network calls.
