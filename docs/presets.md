# Presets — Adapting the Boilerplate to Your Project

This boilerplate ships **batteries included** (auth, database, storage, email, rate limiting, tests, CI). You do not always need all of it. This guide explains which pieces to keep, trim, or extend for five common project shapes, with exact files to touch.

After every trim, re-run the gate: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`. Delete the matching tests and E2E specs together with the code — an orphan test that 404s is a red build.

**Reading this table:** "Keep" means the module stays as is. "Trim" means delete the listed files and their tests. "Extend" means the file to copy when adding your own domain.

| Module          | Files                                                                                                                                                                      | Portfolio       | Simple game/site | SaaS MVP | Large app        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------------- | -------- | ---------------- |
| Auth (server)   | `src/server/auth/`, `src/server/middleware/auth.ts`, `src/lib/auth-client.ts`                                                                                              | Trim            | Trim             | Keep     | Keep + roles     |
| Auth UI         | `src/islands/LoginForm.tsx`, `SignupForm.tsx`, `AuthButtons.tsx`, `TwoFactorSetup.tsx`, `TwoFactorVerify.tsx`, `src/pages/login.astro`, `signup.astro`, `two-factor.astro` | Trim            | Trim             | Keep     | Keep             |
| Items demo      | `src/server/routes/items.ts`, `src/features/items/`, `src/islands/ItemsDashboard.tsx`, `src/pages/dashboard.astro`                                                         | Trim            | Trim             | Extend   | Extend           |
| Storage         | `src/server/routes/storage.ts`, `src/islands/Uploader.tsx`, `src/server/platform/storage.ts`                                                                               | Trim            | Optional         | Keep     | Keep             |
| Email           | `src/server/email/`                                                                                                                                                        | Trim            | Trim             | Keep     | Keep             |
| Rate limit      | `src/server/middleware/rate-limit.ts`                                                                                                                                      | Trim            | Keep             | Keep     | Keep + tiers     |
| DB + migrations | `src/server/core/schema.ts`, `drizzle/`                                                                                                                                    | Optional        | Optional         | Keep     | Keep             |
| E2E             | `tests/e2e/`                                                                                                                                                               | Keep smoke only | Keep smoke only  | Keep all | Keep all + flows |

## Preset 1 — Portfolio / Landing (smallest)

Static pages, a contact form at most. No accounts, no database, no uploads.

**Trim:**

1. Delete `src/server/auth/`, `src/server/middleware/auth.ts`, `src/lib/auth-client.ts`.
2. Delete `src/islands/LoginForm.tsx`, `SignupForm.tsx`, `AuthButtons.tsx`, `src/pages/login.astro`, `src/pages/signup.astro`, `src/pages/dashboard.astro`.
3. Delete `src/server/routes/items.ts`, `src/server/routes/me.ts`, `src/server/routes/storage.ts`, and the matching mounts in `src/server/index.ts` (keep `health`).
4. Delete `src/features/items/`, `src/islands/ItemsDashboard.tsx`, `src/islands/Uploader.tsx`.
5. Delete `src/server/email/` and `src/server/middleware/rate-limit.ts` (also remove its `app.use` line in `src/server/index.ts`).
6. Delete the matching tests: `tests/unit/auth.test.ts`, `tests/unit/routes/auth-guard.test.ts`, `items.test.ts`, `storage.test.ts`, `me.test.ts`, `rate-limit.test.ts`, `tests/unit/hooks/`, `tests/unit/components/`, `tests/unit/store.test.ts`, plus E2E `auth.spec.ts`, `items.spec.ts`, `upload.spec.ts`.
7. Optional: drop `drizzle/`, the schema import, and the Postgres service from CI if nothing reads the database. Keep `docker/compose.yml` out of the way — it is unused until you need it.

**Keep:** `health` route, headers/CORS/origin middleware, error envelope, `validationHook`, landing page, `smoke.spec.ts` plus one axe scan of `/`, lint/typecheck/test, Husky hooks, `AGENTS.md`.

## Preset 2 — Simple Game / Interactive Site (small, mostly client)

A game loop, a quiz, a small tool. State lives in the browser; the server is only needed for high scores or saving progress.

**Trim:** auth server and auth UI (same files as Preset 1, steps 1–2), email, storage unless the game needs uploads.

**Keep:** `src/server/routes/items.ts` as the **template** for your first real endpoint (rename it to `scores.ts` and reshape the Zod schemas), `rate-limit.ts` (a public score endpoint needs it), the items feature slice as the TanStack Query pattern, `client:visible`/`client:load` island discipline for the game canvas.

**Extend:** game state goes in a Zustand store (see `src/features/items/store.ts`); high scores become rows in `items` or a new table via the schema playbook in `AGENTS.md`.

## Preset 3 — SaaS MVP (the default shape)

Multi-user product with accounts, billing later. **Keep everything.** The shipped layout is already this preset:

- `src/server/routes/<context>.ts` per resource, all on the `apiRoutes` chain, all writes behind `requireAuth` and scoped by `userId`.
- `src/server/auth/` for sessions plus OAuth; add the `role` column usage (`requireAdmin`) when you need an admin panel.
- `src/server/email/` for lifecycle mail; add your templates next to the existing four.
- `src/server/middleware/rate-limit.ts` — activate the reserved `RATE_LIMIT_AUTH`/`RATE_LIMIT_SENSITIVE` budgets by wiring them where the code marks the reservation.

**Extend:** copy `src/server/routes/items.ts` → `src/server/routes/<thing>.ts` for each new resource, copy `src/features/items/` → `src/features/<thing>/`, add the table to `src/server/core/schema.ts`, then `pnpm db:generate` + `pnpm db:migrate`. Extend E2E with one spec per user flow.

## Preset 4 — Large App / Team (scale the default)

Everything in Preset 3, plus:

- Split `src/server/routes/` by bounded context (one folder per context: `routes/`, `schemas.ts`, `service.ts`) once a file passes ~300 lines.
- Turn the reserved rate-limit tiers on (see above) and add per-route budgets for expensive endpoints.
- Require the full CI graph on every PR (it already runs: static, unit, E2E, build matrix, audit, container scan, Lighthouse) and keep coverage reports trending up.
- Use the `architect`/`reviewer`/`security` subagents in `.opencode/agent/` for cross-cutting changes, and re-index codegraph (`/index-code`) after large refactors.

## Preset 5 — No-Backend Site (static export)

Docs, blog, marketing site with zero API surface.

**Trim:** everything under `src/server/routes/` except nothing — delete the whole Hono mount: remove `src/pages/api/[...all].ts`, `src/server/`, `drizzle/`, `tests/unit/routes/`, and the API-dependent islands. Set `output: "static"` in `astro.config.mjs` and drop the adapter.

**Keep:** Astro pages, islands, Tailwind theme, UI primitives, axe + smoke specs, lint/typecheck, `AGENTS.md` (trim the backend sections).

## Questionnaire for the End User

If you are picking up this boilerplate and are unsure which preset fits, answer these — each maps to a trim/keep decision above:

1. Do visitors need accounts? No → Preset 1, 2, or 5.
2. Does the browser need to save anything server-side? No → Preset 1 or 5.
3. Is there user-uploaded content? Yes → keep Storage (Preset 3+).
4. Transactional email (verify, reset, receipts)? Yes → keep Email (Preset 3+).
5. More than one developer or more than ~5 resources? Yes → Preset 4 conventions from day one.
6. Deploy target today: VPS/Docker (`node`, default), Vercel, or Cloudflare? Cloudflare Workers is compile-only in v1 — pick it only if you accept the manual items in `docs/deployment-cloudflare.md`.
7. Do you need per-user rate-limit tiers? They are a documented TODO — budget for them or defer explicitly. (TOTP enrollment UI ships with the template: `TwoFactorSetup` on the dashboard plus the `/two-factor` sign-in page.)
