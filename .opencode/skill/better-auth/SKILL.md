---
name: better-auth
description: Better-Auth session auth on Hono. Use for login, signup, sessions, and protected routes.
---

# Better-Auth

- Server: `src/server/auth/` (`index.ts` config, `hooks.ts`); handler mounted in `src/server/index.ts` as `app.on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw))` — outside `apiRoutes`.
- Secret: `BETTER_AUTH_SECRET` (min 32 chars) in `src/server/core/env.ts`; optional Google/GitHub OAuth (`GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET`).
- Protect routes with `src/server/middleware/auth.ts` (session → `c.get("user")`); unauthenticated access returns `{ error: { code: "UNAUTHORIZED", ... } }`. The `/me` route (`src/server/routes/me.ts`) is the session probe.
- Client: `src/islands/AuthButtons.tsx`; RPC client sends cookies (`credentials: "include"` in `src/lib/api-client.ts`). Email flows (verify, reset, 2FA) render via `src/server/email/templates/`.
