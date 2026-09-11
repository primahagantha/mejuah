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

| # | Decision | Choice |
|---|----------|--------|
| 1 | Session scope | Full production boilerplate, everything wired and runnable |
| 2 | Serverless target | **Both Vercel and Cloudflare**, selectable at build time |
| 3 | Database strategy | **Postgres everywhere**; Hyperdrive on Cloudflare, postgres.js elsewhere |
| 4 | Auth scope | Email/password + Google + GitHub OAuth + TOTP 2FA + email verification/reset |
| 5 | Demo domain | Thin vertical `items`/`files` slice, deletable |
| 6 | AI context generation | Generate full `.opencode/` layer ourselves; run `npx skills add Leonxlnx/taste-skill` |
| 7 | Package manager | pnpm (enabled via Corepack; not preinstalled on the target machine) |
| 8 | Docker | Optional for local dev; documented as an external requirement |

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
export interface DbProvider { db: DrizzleDb }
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

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/me` | Current user profile |
| GET | `/api/items` | List own items (paginated) |
| POST | `/api/items` | Create item (Zod validated) |
| PATCH | `/api/items/:id` | Update own item |
| DELETE | `/api/items/:id` | Soft-delete own item |
| POST | `/api/storage/presign` | Create presigned PUT URL + `pending` file row |
| POST | `/api/storage/confirm` | Mark file `uploaded` after client PUT |
| ALL | `/api/auth/*` | Better-Auth handler |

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

| Target | Astro adapter | DB driver | Storage |
|--------|---------------|-----------|---------|
| `node` | `@astrojs/node` (standalone) | postgres.js | AWS SDK v3 → R2 |
| `vercel` | `@astrojs/vercel` | postgres.js (pooled/Neon) | AWS SDK v3 → R2 |
| `cloudflare` | `@astrojs/cloudflare` | Hyperdrive | native `R2Bucket` binding |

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

## 13. Testing & CI

- **Unit/integration (Vitest + RTL):** env schema validation, Zod schemas, rate-limit key derivation, storage presign logic, item route handlers via `app.request()`.
- **E2E (Playwright):** sign-up → verify (mocked) → sign-in, item CRUD, upload happy path, `@axe-core/playwright` a11y scan, auth storage-state reuse.
- **CI (GitHub Actions `ci.yml`):** `biome ci` → `tsc --noEmit` → `vitest run` → Playwright → build all three targets → `pnpm audit` → Trivy image scan.
- **QA automation:** Lighthouse CI on key pages.
- **Git hooks:** Husky + lint-staged (Biome) + Gitleaks.

---

## 14. AI Context Layer

**Single source of truth:** `AGENTS.md` contains architecture map, file boundaries, ALL CLI commands, coding rules (TypeScript strict, no `any`, explicit return types, Biome), security rules, and a "do not" list.

- **`CLAUDE.md`** — a short pointer to `AGENTS.md` (no duplicated content).
- **`.cursorrules`** — ~3 lines: pointer to `AGENTS.md` + hard rules only.
- **`.opencode/agents/`** — architect, backend, frontend, reviewer, security.
- **`.opencode/skills/`** — project-local skill docs for the stack (Astro islands, Hono RPC/security, Zod, Drizzle design/migrations, Better-Auth, Upstash, TanStack Query, Zustand, R2 presigned uploads, Resend/React Email, t3-env, Vitest, Playwright, axe, Biome, Docker multi-stage, MCP tool use, OWASP Top 10).
- **`.opencode/commands/`** — `/db-migrate`, `/review`, `/new-island`.
- **`npx skills add Leonxlnx/taste-skill`** — run during build; result recorded in the spec/plan notes.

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
9. AI context layer + taste-skill install.
10. README + final verification: `biome ci`, `tsc --noEmit`, `vitest run`, `build:node`.

---

## 16. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| pnpm/Docker not installed on target machine | Enable pnpm via Corepack; document Docker as optional; node build must not require Docker |
| Better-Auth schema drift | Schema generated from Better-Auth drizzle adapter; covered by migration + unit test |
| Cloudflare Hyperdrive + postgres.js compatibility | Isolate driver selection in `platform/db.ts`; node/vercel paths fully testable without Cloudflare account |
| Two serverless targets double maintenance | Shared Hono core; adapters differ only in `astro.config.mjs` + `platform/*` |
| AI context files drifting/conflicting | `AGENTS.md` is canonical; `CLAUDE.md`/`.cursorrules` are pointers only |
| R2 presign differences across runtimes | One `StorageProvider` interface, runtime-specific impl, unit-tested contract |

---

## 17. Success Criteria

- `pnpm install` succeeds; `biome ci`, `tsc --noEmit`, and `vitest run` pass.
- `pnpm build:node` produces a standalone server; `dev` serves pages + `/api` with type-checked RPC.
- Auth flows (email/password, OAuth buttons, 2FA enrollment) function against the local DB (OAuth/email credentials user-supplied).
- Item CRUD and R2 presign → upload → confirm work end-to-end locally with a configured R2 account.
- All three build targets compile (`build:node`, `build:vercel`, `build:cloudflare`).
- `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, and `.opencode/` exist and are mutually consistent.
- `npx skills add Leonxlnx/taste-skill` has been attempted and its outcome documented.
