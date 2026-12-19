# Authentication

Better-Auth 1.7 with the Drizzle adapter (Postgres, plural-mapped schema, UUID ids), email/password plus Google and GitHub OAuth, and the two-factor plugin. Options are built in `src/server/auth/index.ts`; the handler is mounted at `/api/auth/*` on the Hono app.

## Auth Flows

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as Astro page
  participant H as Hono /api/auth/*
  participant B as Better-Auth
  participant D as Postgres
  participant E as Resend mailer

  U->>A: sign up (email + password)
  A->>H: POST /api/auth/sign-up/email
  H->>B: create user (unverified)
  B->>D: insert user + account + verification
  B->>E: sendVerification email
  E-->>U: verify link
  U->>H: verify email (token)
  H->>B: mark emailVerified
  U->>H: sign in
  H->>B: create session (cookie)
  B->>D: insert session row
  H-->>U: session cookie
```

Social login (`google`, `github`) follows the standard OAuth round-trip when the corresponding `GOOGLE_*` / `GITHUB_*` env vars are set; empty strings mean the provider is configured but unusable until credentials are supplied. Password reset uses `sendReset` and verification uses `sendVerification` from `src/server/auth/hooks.ts`, both delivered through the Resend mailer.

## Protecting Routes

```ts
import { getUser, requireAuth } from "../middleware/auth";
```

- `requireAuth` resolves the session via `auth.api.getSession` on the raw request headers, sets `user` (`{ id, email, role }`) on the context, or returns `401 UNAUTHORIZED`.
- `getUser(c)` reads the authenticated user inside a handler.
- `requireAdmin` returns `403 FORBIDDEN` unless `user.role === "admin"` (roles come from the `role` enum, default `"user"`).

`items` and `storage` routes both mount `requireAuth` for all their endpoints; `me` returns the current session user.

## Client UI

`src/lib/auth-client.ts` exports `authClient` (`createAuthClient()` from `better-auth/react`). The shipped UI:

- `src/islands/LoginForm.tsx` — email/password sign-in plus Google and GitHub buttons (`authClient.signIn.email`, `authClient.signIn.social`).
- `src/islands/SignupForm.tsx` — name/email/password sign-up (`authClient.signUp.email`).
- `src/islands/AuthButtons.tsx` — session-aware header state via `authClient.useSession()`, with sign-out.
- `src/pages/dashboard.astro` — fail-closed server guard: it resolves the session in frontmatter and redirects to `/login` when there is no session or when the session lookup throws (so it degrades safely without a database).

OAuth providers are only registered when both the client id and secret are set, so unset credentials do not produce broken provider endpoints.

**Not built yet:** TOTP enrollment UI. The server side (Better-Auth `twoFactor()` plugin plus the `two_factor` table) is wired, but there is no enrollment/challenge screen, so there is no two-factor E2E spec. Live sign-in and verification also need Postgres plus a Resend key.

## Email Verification

`emailAndPassword.requireEmailVerification` is `true`: new accounts must verify before signing in with a password. Verification, reset, welcome, and two-factor-enabled messages are React Email templates in `src/server/email/templates/`.

## Sessions and Cookies

Sessions are database-backed (`sessions` table with token, expiry, IP, user agent) and carried in the Better-Auth cookie. The RPC client includes credentials (`src/lib/api-client.ts`), so island requests authenticate automatically. The `auth` object export also provides `Session` and `AuthUser` types via `auth.$Infer`.

## Configuration

| Env                                         | Purpose                                   |
| ------------------------------------------- | ----------------------------------------- |
| `BETTER_AUTH_SECRET`                        | Session/crypto secret (≥ 32 chars)        |
| `APP_URL`                                   | Base URL (also the Better-Auth `baseURL`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth                              |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth                              |
