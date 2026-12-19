# Astro Fullstack Boilerplate — Design Specification

- **Date:** 2026-09-12
- **Status:** Approved (pending spec review)
- **Project:** astro-fullstack-boilerplate v1.0.0
- **Package manager:** pnpm (Node >= 20)

---

## 1. Goals & Non-Goals

### Goals

- A production-shaped, type-safe fullstack boilerplate: Astro shell, React islands, Hono backend, Drizzle/Postgres, Better-Auth, Cloudflare R2 storage, Resend email, Upstash rate limiting.
- **One codebase, three runtimes, selectable at build time:** Node (self-hosted/Docker), Vercel, and Cloudflare Workers/Pages.
- End-to-end type safety from DB schema → Zod → Hono RPC → React client (`hc<AppType>`).
- Security by default: headers, CORS allowlist, origin/CSRF checks, rate limiting, env secret separation, injection prevention.
- Tested and CI-gated: Vitest, Playwright, axe-core, Lighthouse CI, Trivy, audit.
- A **single source of truth** for AI agents (`AGENTS.md`), with `CLAUDE.md` and `.cursorrules` as thin pointers to avoid context conflicts and token waste.
- A thin vertical demo slice (`items` + `files`) that exercises the whole pipeline and is deletable in one pass.

### Non-Goals

- Multi-tenant / organization / teams features (Better-Auth organization plugin is out of scope).
- Billing/payments.
- i18n.
- A component library of its own — shadcn/ui is the styling base.
- Production secret provisioning or cloud account setup (documented, not automated).

---

## 2. Decisions (Resolved)

| #   | Decision              | Choice                                                                                                                                    |
| --- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Session scope         | Full production boilerplate, everything wired and runnable                                                                                |
| 2   | Serverless target     | **Both Vercel and Cloudflare**, selectable at build time                                                                                  |
| 3   | Database strategy     | **Postgres everywhere**; Hyperdrive on Cloudflare, postgres.js elsewhere                                                                  |
| 4   | Auth scope            | Email/password + Google + GitHub OAuth + TOTP 2FA + email verification/reset                                                              |
| 5   | Demo domain           | Thin vertical `items`/`files` slice, deletable                                                                                            |
| 6   | AI context generation | Generate full `.opencode/` layer ourselves; run `npx skills add Leonxlnx/taste-skill`                                                     |
| 7   | Package manager       | pnpm when available, but **every tool must be runnable via `npx`** (no global installs required)                                          |
| 8   | Docker                | Optional for local dev; documented as an external requirement                                                                             |
| 9   | Code indexing         | **colbymchenry/codegraph**, installed **project-scoped** inside `boilerplate/` (not global)                                               |
| 10  | User-assistant agent  | Dedicated `.opencode/agent/guide.md` subagent that onboards the user and answers build/deploy/feature questions                           |
| 11  | Documentation         | Full human docs: README (intro, features, deploy) + `docs/` guides (getting-started, architecture, deployment, security, troubleshooting) |
| 12  | Open items            | All unresolved questions captured in `2026-09-12-discovery-questions.md`; defaults assumed if unanswered                                  |

---

## 3. Architecture

### 3.1 Runtime topology

```
Browser
  │  (static assets + SSR HTML)
  ▼
Astro shell ── islands (React) ──hc<AppType>──┐
  │                                           │
  └── /api/[...all] ──► Hono app ◄────────────┘
                          │
        ┌─────────────────┼───────────────────┐
        ▼                 ▼                   ▼
   Drizzle ORM      Rate limiter         Email (Resend)
        │            (Upstash)
        ▼
   PostgreSQL  ◄── Hyperdrive (Cloudflare only)
        │
   Cloudflare R2 (presigned PUT from browser, server-side presign)
```

### 3.2 Bounded contexts

- **`core`** — env, db, schema, logger, platform abstraction. No business logic.
- **`auth`** — Better-Auth config, hooks, middleware, guards.
- **`storage`** — R2 client abstraction + presign/confirm routes.
- **`items`** — demo domain: routes + feature slice (client hooks/components).
- **`email`** — Resend client + React Email templates.

Each context has a barrel (`index.ts`) and may only import from its own folder plus `core`.

### 3.3 Platform abstraction

`src/server/platform/` exposes runtime-neutral interfaces and swaps implementations by `DEPLOY_TARGET`:

```ts
// platform/env.ts
export interface Env {
  DATABASE_URL: string;
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  R2_ACCOUNT_ID: string;
  R2_ACCESS_KEY_ID: string;
  R2_SECRET_ACCESS_KEY: string;
  R2_BUCKET: string;
  RESEND_API_KEY: string;
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;
  APP_URL: string;
  CORS_ORIGINS: string;
  SENTRY_DSN?: string;
}
```

```ts
// platform/db.ts
export interface DbProvider {
  db: DrizzleDb;
}
// node/vercel -> postgres.js(DATABASE_URL)
// cloudflare  -> drizzle(drizzle-orm/postgres-js) over Hyperdrive binding connection string
```

```ts
// platform/storage.ts
export interface StorageProvider {
  presignPut(key: string, contentType: string, expiresIn: number): Promise<string>;
  delete(key: string): Promise<void>;
}
// node/vercel -> @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner (R2 endpoint)
// cloudflare  -> R2Bucket binding (createSignedUrl / presigned via S3 API)
```

---

## 4. Repository Layout

```
boilerplate/
├─ src/
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ dashboard.astro
│  │  ├─ login.astro
│  │  ├─ signup.astro
│  │  └─ api/[...all].ts          # Hono handler entry
│  ├─ layouts/BaseLayout.astro
│  ├─ components/                 # Astro components
│  ├─ components/ui/              # shadcn/ui primitives
│  ├─ islands/                    # React islands
│  │  ├─ ItemsDashboard.tsx
│  │  ├─ Uploader.tsx
│  │  └─ AuthButtons.tsx
│  ├─ features/items/             # demo slice
│  │  ├─ api.ts                   # hc calls
│  │  ├─ hooks.ts                 # TanStack Query hooks
│  │  ├─ store.ts                 # Zustand UI state
│  │  ├─ components/
│  │  └─ index.ts
│  ├─ lib/
│  │  ├─ api-client.ts            # hc<AppType>
│  │  ├─ query-client.ts
│  │  └─ utils.ts                 # cn()
│  ├─ styles/global.css
│  └─ server/
│     ├─ index.ts                 # Hono app + AppType
│     ├─ routes/{items,storage,me}.ts
│     ├─ middleware/{auth,rate-limit,cors,origin,logger,headers}.ts
│     ├─ core/{env,db,schema,logger}.ts
│     ├─ auth/{index.ts,hooks.ts}
│     ├─ storage/index.ts
│     ├─ email/{index.ts,templates/*.tsx}
│     └─ platform/{env,db,storage}.ts + {node,cloudflare,vercel}.ts
├─ drizzle/
│  ├─ migrations/
│  └─ seed.ts
├─ tests/
│  ├─ unit/**/*.test.ts
│  └─ e2e/**/*.spec.ts
├─ scripts/
│  ├─ setup.ts
│  ├─ db-reset.ts
│  └─ deploy.ts
├─ .opencode/
│  ├─ agents/*.md
│  ├─ skills/*/SKILL.md
│  └─ commands/*.md
├─ .github/workflows/ci.yml
├─ docker/{Dockerfile,compose.yml}
├─ docs/superpowers/specs/
├─ AGENTS.md
├─ CLAUDE.md
├─ .cursorrules
├─ README.md
├─ astro.config.mjs
├─ drizzle.config.ts
├─ biome.json
├─ tsconfig.json
├─ tailwind.config.ts
├─ vitest.config.ts
├─ playwright.config.ts
├─ wrangler.jsonc
├─ vercel.json
├─ .env.example
└─ package.json
```

---

## 5. Data Layer

### 5.1 Schema (single Postgres dialect)

**Auth tables** (Better-Auth Drizzle adapter):

- `users` — id, name, email (unique), emailVerified, image, twoFactorEnabled, createdAt, updatedAt.
- `sessions` — id, userId, token, expiresAt, ipAddress, userAgent, createdAt, updatedAt.
- `accounts` — id, userId, providerId, accountId, access/refresh tokens, expiresAt.
- `two_factor` — id, userId, secret, backupCodes.
- `verification` — id, identifier, value, expiresAt.

**Demo tables:**

- `items` — `id uuid pk`, `userId fk→users`, `title`, `description`, `status enum('todo','in_progress','done')`, `createdAt`, `updatedAt`, `deletedAt`. Index on `(userId, createdAt)`.
- `files` — `id uuid pk`, `userId fk→users`, `key text unique`, `mime`, `size int`, `status enum('pending','uploaded')`, `createdAt`.

### 5.2 Migrations & Seeding

- `drizzle-kit generate` produces SQL into `drizzle/migrations`; `drizzle-kit migrate` applies.
- `drizzle-seed` seeds a default test user (`test@example.com`) and ~20 sample items for local dev.

### 5.3 Driver resolution

- **node / vercel:** `postgres.js` client, singleton per process, pooled.
- **cloudflare:** `ConnectionString` from Hyperdrive binding; `postgres.js` over Hyperdrive (Workers-compatible build).
- Same Drizzle schema instance everywhere; only the connection differs.

---

## 6. Authentication (Better-Auth)

- **Methods:** email/password, Google OAuth, GitHub OAuth.
- **2FA:** TOTP (authenticator app) with backup codes.
- **Email flows:** email verification on signup, password reset, 2FA-enabled notice — all sent via Resend.
- **Session:** Better-Auth session cookies; `SameSite=Lax` in dev, `Lax` + `Secure` in prod; `httpOnly`.
- **CSRF:** origin verification middleware on all mutating requests; no cross-origin credentialed requests except allowlisted origins.
- **Guards:** `protectedRoute()` helper reads the session, sets `c.get('user')`, returns 401 otherwise; ownership checks live in route handlers.
- **Open-redirect defense:** callback/redirect URLs validated against `APP_URL` host.

---

## 7. API / RPC

### 7.1 Routes

| Method | Path                   | Description                                   |
| ------ | ---------------------- | --------------------------------------------- |
| GET    | `/api/me`              | Current user profile                          |
| GET    | `/api/items`           | List own items (paginated)                    |
| POST   | `/api/items`           | Create item (Zod validated)                   |
| PATCH  | `/api/items/:id`       | Update own item                               |
| DELETE | `/api/items/:id`       | Soft-delete own item                          |
| POST   | `/api/storage/presign` | Create presigned PUT URL + `pending` file row |
| POST   | `/api/storage/confirm` | Mark file `uploaded` after client PUT         |
| ALL    | `/api/auth/*`          | Better-Auth handler                           |

### 7.2 Contracts

- All request bodies/params validated with `@hono/zod-validator`.
- Errors normalized to `{ error: { code, message } }`; codes: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `RATE_LIMITED` (429), `INTERNAL` (500).
- `export type AppType = typeof app;` consumed by `hc<AppType>` in `src/lib/api-client.ts`.

### 7.3 Middleware pipeline (order matters)

`requestId + logger → secure-headers → cors → origin-verify → rate-limit → auth → route → error handler`

---

## 8. Frontend

- **Server state:** TanStack Query; keys colocated in `features/items` (`itemKeys.list(filters)` etc.). Mutations invalidate on success.
- **Client state:** Zustand for modal open/filters/upload progress only. No server data in Zustand.
- **UI:** Tailwind + shadcn/ui + Lucide React. Forms use React Hook Form + Zod resolver.
- **Islands:** `client:load` for dashboard, `client:visible` for uploader, `client:idle` for auth buttons. Minimal client JS.
- **Accessibility:** semantic HTML, focus management in modals, axe scan in e2e.

---

## 9. Storage (Cloudflare R2)

- Server generates **presigned PUT** URLs; browser uploads directly to R2 (app never proxies bytes; zero egress through app).
- `presign` validates mime + size limits (env-configurable, default 10 MB) and creates a `files` row with `status=pending`.
- `confirm` verifies the object exists (HEAD) then flips status to `uploaded`.
- Delete removes the object and the row.
- Same `StorageProvider` interface for node/vercel (S3 SDK) and cloudflare (native binding).

---

## 10. Security

- **Headers:** CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` via `hono/secure-headers`.
- **CORS:** strict origin whitelist, `credentials: true`.
- **Rate limiting:** `@upstash/ratelimit` sliding window; keyed by IP for anonymous, by user ID for authed routes.
- **Injection:** parameterized queries only (Drizzle); Zod input sanitization (trim/strip) on write schemas; React auto-escaping for XSS.
- **Secrets:** `@t3-oss/env-core` with separate `server`/`client` schemas — server secrets cannot enter the client bundle; missing vars fail the build.
- **Supply chain:** `pnpm audit` + Trivy container scan in CI; Gitleaks pre-commit via Husky + lint-staged.

---

## 11. Env & Observability

- `server/core/env.ts` validates `server` vars (t3-env + Zod); `client` public vars exposed via `import.meta.env.PUBLIC_*` pattern validated on the client schema.
- `.env.example` documents every variable; `.env` is gitignored.
- **Logging:** Pino JSON logs for Hono and Astro SSR, request-scoped child logger carrying `requestId`.
- **Error tracking:** Sentry/OTel hook point; enabled only when `SENTRY_DSN` is present, otherwise no-op.

---

## 12. Deployment Presets

| Target       | Astro adapter                | DB driver                 | Storage                   |
| ------------ | ---------------------------- | ------------------------- | ------------------------- |
| `node`       | `@astrojs/node` (standalone) | postgres.js               | AWS SDK v3 → R2           |
| `vercel`     | `@astrojs/vercel`            | postgres.js (pooled/Neon) | AWS SDK v3 → R2           |
| `cloudflare` | `@astrojs/cloudflare`        | Hyperdrive                | native `R2Bucket` binding |

- `astro.config.mjs` selects the adapter based on `DEPLOY_TARGET` (default `node`).
- `wrangler.jsonc` declares bindings (Hyperdrive, R2) for Cloudflare.
- `vercel.json` holds build/runtime config.
- `docker/Dockerfile` (multi-stage, non-root, pnpm) + `docker/compose.yml` (Postgres 16 + app) for node/self-hosted.
- pnpm scripts:

```
dev, build, preview
build:node, build:vercel, build:cloudflare
db:generate, db:migrate, db:seed, db:reset, db:studio
docker:up, docker:down
lint, format, typecheck, test, test:e2e, test:a11y
```

---

## 13. Testing & QA

Testing is a first-class build phase, not an afterthought. Four layers: **static → unit/integration → E2E → quality audits**, all gated in CI.

### 13.1 Layer 1 — Static analysis

| Tool                  | Command                                              | Gate                      |
| --------------------- | ---------------------------------------------------- | ------------------------- |
| Biome (lint + format) | `npx biome ci .`                                     | Zero errors/warnings      |
| TypeScript            | `npx tsc --noEmit`                                   | Zero type errors (strict) |
| Dependency audit      | `npx pnpm audit --audit-level high` (or `npm audit`) | No high/critical          |
| Secret scan           | `gitleaks detect` (pre-commit + CI)                  | No leaks                  |

### 13.2 Layer 2 — Unit & integration (Vitest + React Testing Library)

Config: `vitest.config.ts` with two projects — `node` (server) and `jsdom` (components). Coverage via `@vitest/coverage-v8` (report, no hard gate initially).

Test files (one per unit under test):

| Area              | File                               | What it asserts                                                                                              |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Env validation    | `tests/unit/env.test.ts`           | Missing/invalid server vars fail fast; client schema rejects server secrets                                  |
| Zod schemas       | `tests/unit/schemas.test.ts`       | Item create/update accepts valid, rejects bad types, trims/strips strings                                    |
| Rate limiting     | `tests/unit/rate-limit.test.ts`    | Key derivation (IP vs userId), limit exceeded → 429 + `Retry-After`                                          |
| Storage presign   | `tests/unit/storage.test.ts`       | `StorageProvider` contract: presign returns URL + pending row; confirm flips to uploaded; mime/size rejected |
| Item routes       | `tests/unit/routes/items.test.ts`  | Hono `app.request()`: auth guard 401, ownership 403, CRUD happy path, validation 400, pagination cursor      |
| Auth routes       | `tests/unit/routes/auth.test.ts`   | Session resolution, protectedRoute sets `c.get('user')`, unauthenticated rejected                            |
| Error shape       | `tests/unit/errors.test.ts`        | Errors normalized to `{ error: { code, message, requestId } }`                                               |
| Components        | `tests/unit/components/*.test.tsx` | RTL: ItemsDashboard renders/empty/loading, Uploader validates file type/size, AuthButtons states             |
| React Query hooks | `tests/unit/hooks/items.test.ts`   | Query keys correct; mutations invalidate the right keys (mock fetch)                                         |

- DB-touching tests use a disposable Postgres schema per run (transaction rollback or `db:reset` + seed).
- Hono routes are tested in-process via `app.request()` — no network, no server boot.
- Server-only modules are mocked with `vi.mock` for the `jsdom` project.

### 13.3 Layer 3 — End-to-end (Playwright)

**Headless always** — `use: { headless: true }` is the default and the only mode in CI. Headed mode is opt-in locally via `--headed` for debugging only. No headed requirement anywhere in the pipeline.

Config: `playwright.config.ts`, **Chromium only by default** (Firefox/WebKit opt-in via env), one mobile viewport run as a separate project, `webServer` boots `dev` against a seeded test DB. Auth is reused via `storageState` (sign in once in a setup project).

**Speed rules (fast by default):**

- **One worker per core, fully parallel** — `fullyParallel: true`, `workers: '50%'` in CI.
- **Chromium only** in the default run; the multi-browser matrix is opt-in.
- **Auth state reused** — sign in once in a `setup` project, not per test.
- **Seed once, not per test** — a single seeded DB; tests create uniquely-named rows and clean up their own data (no global reset between tests).
- **Mock all external services** (R2, Resend, Upstash) — no network to third parties.
- **`reuseExistingServer`** locally so Playwright does not reboot Astro on every run.
- **Retries only in CI** (`retries: 1`); `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`.
- **Sharding** available (`--shard=i/n`) for larger suites.

| Spec   | File                           | Flow                                                                                              |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------- |
| Auth   | `tests/e2e/auth.spec.ts`       | Sign up → (verification mocked/bypassed in test) → sign in → sign out → protected route redirects |
| 2FA    | `tests/e2e/two-factor.spec.ts` | Enroll TOTP via test secret → verify → login challenge with code                                  |
| Items  | `tests/e2e/items.spec.ts`      | Create, edit, complete, delete an item; list pagination; empty state                              |
| Upload | `tests/e2e/upload.spec.ts`     | Presign → PUT to a stubbed R2 endpoint → confirm → file listed; oversized/type rejected           |
| A11y   | `tests/e2e/a11y.spec.ts`       | `@axe-core/playwright` scan landing, login, dashboard — zero serious/critical violations          |
| Smoke  | `tests/e2e/smoke.spec.ts`      | Landing loads, `/api/health` returns ok, no console errors                                        |

- External services (R2, Resend, Upstash) are stubbed in E2E via a local mock server or `page.route`, so E2E needs no cloud accounts.
- Traces + screenshots captured on failure (retained in CI artifacts).

### 13.3.1 Verification is mandatory

Writing tests is not the deliverable — **running them green is**. Every phase must be executed and its output captured before it is called done:

- Each layer's command is run during the build, not merely authored (§13.6).
- `vitest run`, `playwright test`, `biome ci`, `tsc --noEmit` must all pass with real output shown.
- Any failure encountered is fixed and re-run until green (this is the "lagi diperbaiki" loop).
- The final report states, per command, pass/fail and the observed result — no claims without output (see `verification-before-completion`).
- If a test cannot run (missing cloud account), it must be stubbed so it still runs; an un-runnable test is not counted as passing.

### 13.4 Layer 4 — Quality audits

| Audit             | Tool                                   | Target                    | Gate                                     |
| ----------------- | -------------------------------------- | ------------------------- | ---------------------------------------- |
| Lighthouse CI     | `@lhci/cli` against built `build:node` | Landing + dashboard       | Perf/a11y/best-practices/SEO ≥ 90 (warn) |
| Accessibility     | `@axe-core/playwright`                 | Key pages                 | No serious/critical                      |
| Bundle size       | build output check                     | Client JS budget          | Island JS under budget (warn)            |
| Container scan    | Trivy                                  | `docker/Dockerfile` image | No high/critical CVEs                    |
| Dead code / graph | codegraph `codegraph files` / impact   | —                         | Informational                            |

### 13.5 CI pipeline (`.github/workflows/ci.yml`)

Ordered job graph, all on `ubuntu-latest` with a **Postgres service container**:

1. `install` — `npx pnpm install --frozen-lockfile` (fallback `npm ci`).
2. `static` — `biome ci` → `tsc --noEmit`.
3. `unit` — `vitest run --coverage` (upload coverage artifact).
4. `e2e` — install Playwright browsers → `playwright test` (upload traces/screenshots on failure).
5. `build` — matrix `[node, vercel, cloudflare]` → `build:<target>`.
6. `audit` — `pnpm audit` + Gitleaks.
7. `container` — build Docker image → Trivy scan.
8. `lighthouse` — run LHCI against the built node server (main branch / PR label).

- Unit and E2E both get the Postgres service; E2E additionally seeds via `db:seed`.
- A failed stage blocks merge; coverage is reported but not gated initially.

### 13.6 Local QA commands

```
npx vitest run              # unit + integration (fast, no server)
npx vitest                  # watch
npx playwright test         # e2e (headless, boots dev server)
npx playwright test --headed  # debug only, never CI
npx playwright test --ui    # e2e interactive debugger
npx biome ci .              # static
npx tsc --noEmit            # types
npx lhci autorun            # lighthouse
```

All E2E runs are headless unless `--headed` is passed explicitly.

### 13.7 Git hooks

- **Husky** `pre-commit` → **lint-staged** runs Biome on staged files; **Gitleaks** scans for secrets.
- **Husky** `pre-push` → `tsc --noEmit` + `vitest run` (fast subset) to catch breakage before CI.

---

## 14. AI Context Layer

**Single source of truth:** `AGENTS.md`.

### 14.1 `AGENTS.md` structure

It MUST open with a **Project Context** block (the first thing a fresh agent reads) that answers "what is this and where does it deploy" without opening any other file:

1. **Purpose** — one paragraph: what the boilerplate is for.
2. **Deploy targets** — `node` (VPS/Docker), `vercel`, `cloudflare` — and how `DEPLOY_TARGET` selects them.
3. **Stack at a glance** — Astro/React, Hono, Drizzle/Postgres, Better-Auth, R2, Resend, Upstash.
4. **Architecture map + file boundaries** — which folders own what.
5. **All CLI commands** — dev/build/db/test/docker per target.
6. **Coding rules** — TypeScript strict, no `any`, explicit return types, Biome, Tailwind conventions.
7. **Security rules** — middleware order, secret separation, validation expectations.
8. **"Do not" list** — no raw SQL, no client-side secrets, no Node APIs in the Hono core, etc.
9. **Codegraph usage** — prefer `codegraph_explore` before grep/read (see §16).

### 14.2 Pointer files (anti token-waste)

- **`CLAUDE.md`** — pointer to `AGENTS.md`, plus the 2–3 most critical facts (purpose + deploy targets) so an agent that only reads this still knows what the project is. **No duplicated architecture/commands.**
- **`.cursorrules`** — ~3 lines: point to `AGENTS.md` + hard rules only (TS strict, no `any`, Biome).
- Rationale: `AGENTS.md` is canonical; the others are thin pointers to prevent conflicting context and token waste.

### 14.3 `.opencode/` layer

- **`.opencode/agent/`** (subagents): `architect`, `backend`, `frontend`, `reviewer`, `security`, and **`guide`** — a user-facing onboarding assistant (see §14.4).
- **`.opencode/skill/`** — project-local skill docs for the stack (Astro islands, Hono RPC/security, Zod, Drizzle design/migrations, Better-Auth, Upstash, TanStack Query, Zustand, R2 presigned uploads, Resend/React Email, t3-env, Vitest, Playwright, axe, Biome, Docker multi-stage, codegraph, OWASP Top 10).
- **`.opencode/command/`** — `/db-migrate`, `/review`, `/new-island`, `/deploy <target>`, `/index-code`.

### 14.4 The `guide` subagent

A dedicated subagent whose sole job is to help the **user of the boilerplate** (not to write features):

- **Onboarding:** explains what the boilerplate is, how to run it, and which deploy target fits.
- **Answers:** "what does this do", "how do I deploy to X", "how do I add auth/OAuth/2FA", "how does R2 upload work", "where is X".
- **Delegates:** points to `docs/` guides and `AGENTS.md`; for actual code changes it hands off to `backend`/`frontend`.
- **Uses codegraph** to answer "where/how" questions cheaply instead of file crawling.
- Defined in `.opencode/agent/guide.md` with a description that triggers on user questions like "how do I…", "what is…", "deploy", "fitur".

### 14.5 External skills

- **`npx skills add Leonxlnx/taste-skill`** — run during build; result recorded in the plan notes.

---

## 15. Build Order (Implementation Phases)

1. Repo init: git, pnpm via Corepack, `package.json`, `tsconfig`, Biome, Tailwind.
2. Core: env, platform abstraction, db, schema, logger.
3. Auth: Better-Auth config + hooks + guards.
4. Backend: middleware pipeline + items/storage/me routes + `AppType`.
5. Frontend: Astro shell, islands, demo feature slice, shadcn/ui.
6. Storage + email integrations.
7. Deploy presets: node/vercel/cloudflare configs + Docker.
8. Tests (Vitest, Playwright, axe) + CI workflow.
9. AI context layer (`AGENTS.md` + pointers + `.opencode/` incl. `guide`) + taste-skill install.
10. Install **codegraph** project-scoped (`codegraph init`, `codegraph install`) and verify indexing.
11. Full documentation set (README + `docs/` guides).
12. Final verification: `biome ci`, `tsc --noEmit`, `vitest run`, `build:node`.

---

## 16. Code Indexing (codegraph)

**Tool:** [colbymchenry/codegraph](https://github.com/colbymchenry/codegraph) — pre-indexed local code knowledge graph, single MCP tool `codegraph_explore`, ~62% fewer tokens / 88% fewer tool calls per its benchmarks.

- **Scope:** installed **inside `boilerplate/` only** — `.codegraph/` index and a project-local MCP config. **Not global**; no writes to `~/.config/opencode`.
- **Setup:** `npx @colbymchenry/codegraph install` (wires the MCP server for detected agents, project-scoped) then `codegraph init` at the repo root to build the graph.
- **Usage rule (also in `AGENTS.md`):** answer structural questions with `codegraph_explore` first; treat its returned source as already read; fall back to grep/read only for unindexed or non-source files.
- **Gitignore:** `.codegraph/` is ignored (local artifact).
- **Docs:** a short section in `docs/architecture.md` explains why indexing exists and how to re-index (`codegraph init` / auto-sync).
- The `guide` subagent uses codegraph to answer "where is X / how does Y work" cheaply.

---

## 17. Documentation

Human-facing docs are a deliverable, not an afterthought. Everything below ships in the repo.

### 17.1 `README.md` (top-level, detailed)

1. **Introduction** — what the boilerplate is, who it is for.
2. **Feature list** — full breakdown (auth, DB, RPC, storage, email, rate limiting, security, testing, CI).
3. **Tech stack** — table with each technology and its role.
4. **Quick start** — prerequisites (Node 20+, pnpm via Corepack, Docker optional), install, env setup, DB migrate/seed, `dev`.
5. **Deploy overview** — how to choose between node/VPS, Vercel, Cloudflare; link to the deployment guide.
6. **Project structure** — annotated tree.
7. **Scripts reference** — every pnpm script.
8. **AI context & agents** — AGENTS.md/CLAUDE.md/.cursorrules, `.opencode/` agents/skills/commands, the `guide` subagent, codegraph.
9. **Testing** — how to run unit/e2e/a11y.
10. **License / credits.**

### 17.2 `docs/` guides (di-`docs/`)

| File                       | Contents                                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `getting-started.md`       | Step-by-step local setup, env vars, first run, default seed account                                            |
| `architecture.md`          | Diagrams, bounded contexts, RPC flow, platform abstraction, codegraph                                          |
| `authentication.md`        | Better-Auth flows, OAuth setup (Google/GitHub), 2FA, email verification                                        |
| `database.md`              | Schema, Drizzle workflow, migrations, seeding, Hyperdrive note                                                 |
| `storage.md`               | R2 setup, presigned upload flow, CORS config on the bucket                                                     |
| `security.md`              | Middleware order, headers, CORS, rate limiting, secret hygiene                                                 |
| `deployment-node.md`       | VPS/Docker deployment                                                                                          |
| `deployment-vercel.md`     | Vercel deployment                                                                                              |
| `deployment-cloudflare.md` | Workers/Pages + Hyperdrive + R2 bindings                                                                       |
| `testing.md`               | Vitest/RTL unit & integration, Playwright E2E, axe a11y, Lighthouse, CI job graph, coverage, local QA commands |
| `troubleshooting.md`       | Common errors (env validation, DB connection, R2 presign, Hyperdrive)                                          |
| `ai-agents.md`             | How the AI context layer is organized and how to extend it                                                     |

- `.env.example` is fully commented; each variable links to the guide that uses it.
- Docs live in `docs/` (not `docs/superpowers/`, which holds process specs/plans).

---

## 18. Risks & Mitigations

| Risk                                                              | Mitigation                                                                                                                                                       |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm/Docker not installed on target machine                       | Every tool runnable via `npx`; document Docker as optional; node build must not require Docker                                                                   |
| Better-Auth schema drift                                          | Schema generated from Better-Auth drizzle adapter; covered by migration + unit test                                                                              |
| Cloudflare Hyperdrive + postgres.js compatibility                 | Isolate driver selection in `platform/db.ts`; node/vercel paths fully testable without Cloudflare account                                                        |
| Two serverless targets double maintenance                         | Shared Hono core; adapters differ only in `astro.config.mjs` + `platform/*`                                                                                      |
| AI context files drifting/conflicting                             | `AGENTS.md` is canonical; `CLAUDE.md`/`.cursorrules` are pointers only                                                                                           |
| R2 presign differences across runtimes                            | One `StorageProvider` interface, runtime-specific impl, unit-tested contract                                                                                     |
| codegraph index going stale                                       | Built-in file watcher auto-sync + connect-time reconciliation; `codegraph init` documented for manual rebuild                                                    |
| `.codegraph/` polluting the repo                                  | Project-local, gitignored artifact; never committed                                                                                                              |
| Agent burns tokens re-crawling files                              | `AGENTS.md` + `guide` agent instruct `codegraph_explore` first; treat returned source as read                                                                    |
| Documentation drifting from code                                  | Docs are a build phase deliverable; `guide` agent points to `docs/`; final verification checks links/structure                                                   |
| `npx skills add` (taste-skill) failing or fetching remote content | Run during build, record outcome; failure is non-blocking and documented                                                                                         |
| E2E suite too slow / flaky                                        | Headless Chromium-first, fully parallel, reused auth state, seeded-once DB with per-test data cleanup, stubbed externals, retries only in CI, sharding available |
| Tests written but never actually run                              | §13.3.1 makes execution mandatory; each layer re-run until green and reported with observed output                                                               |

---

## 19. Success Criteria

- `npx`-based scripts succeed (pnpm not required); `biome ci`, `tsc --noEmit`, and `vitest run` pass.
- Unit/integration suite covers env, schemas, rate limiting, storage contract, item/auth routes, error shape, and key components (§13.2).
- E2E suite covers auth, 2FA, item CRUD, upload, a11y, and smoke (§13.3) against a seeded Postgres, with external services stubbed.
- E2E runs **headless** (Chromium-first, parallel, auth state reused, no external network) and completes within a fast target (single-digit minutes, all specs); headed mode is debug-only.
- Every testing layer is actually executed during the build and re-run until green; the final report shows command + observed output per layer (§13.3.1).
- Lighthouse and axe run on landing + dashboard; no serious/critical a11y violations.
- CI pipeline (§13.5) runs static → unit → e2e → build matrix → audit → container scan → Lighthouse, all green; local QA commands (§13.6) work.
- `build:node` produces a standalone server; `dev` serves pages + `/api` with type-checked RPC.
- Auth flows (email/password, OAuth buttons, 2FA enrollment) function against the local DB (OAuth/email credentials user-supplied).
- Item CRUD and R2 presign → upload → confirm work end-to-end locally with a configured R2 account.
- All three build targets compile (`build:node`, `build:vercel`, `build:cloudflare`).
- `AGENTS.md` (canonical, with Project Context header), `CLAUDE.md`, `.cursorrules`, and `.opencode/` exist and are mutually consistent.
- `.opencode/agent/guide.md` exists and answers onboarding ("what is this", "where does it deploy") correctly.
- codegraph is installed project-locally, indexing succeeds, and `AGENTS.md` documents the `codegraph_explore`-first rule.
- README + `docs/` guides (at least the 12 listed in §17.2) exist, with working links and Mermaid diagrams.
- `npx skills add Leonxlnx/taste-skill` has been attempted and its outcome documented.
