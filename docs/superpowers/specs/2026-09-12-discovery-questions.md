# Boilerplate Discovery Questions

- **Date:** 2026-09-12
- **Status:** Open — to be answered before implementation
- **Purpose:** Capture every decision needed to build the Astro fullstack boilerplate exactly as intended. This replaces ad-hoc Q&A during brainstorming.

How to use: answer inline after each question (or write `default` to accept the recommended option). Sections marked **[blocking]** must be answered before Phase 1. Everything else can be answered later, but defaults are assumed if left blank.

---

## A. Scope & Deliverables **[blocking]**

- **A1.** Deliverable depth — (a) full production boilerplate with everything wired and runnable, (b) full scaffold with thin stubs, (c) docs/context only?
  - Recommended: **(a)**
  - Answer:
- **A2.** Is the `items`/`files` demo domain wanted, or should the project ship with no example resource?
  - Recommended: **thin vertical `items` + `files` slice, deletable**
  - Answer:
- **A3.** Should the demo slice be removable in one pass (one folder + one route + one migration)? Confirm.
  - Recommended: **yes**
  - Answer:
- **A4.** Language of documentation — Indonesian, English, or bilingual?
  - Recommended: **English code/docs, but README intro in Indonesian if desired** — confirm preference
  - Answer:
- **A5.** Language of code comments and commit messages?
  - Recommended: **English, no comments unless necessary**
  - Answer:
- **A6.** License to include (MIT, Apache-2.0, proprietary/none)?
  - Recommended: **MIT**
  - Answer:

---

## B. Runtime & Tooling **[blocking]**

- **B1.** Package manager — pnpm (via Corepack), npm, or bun? Note: **all tooling in this project will be invoked via `npx`, so pnpm is not required.**
  - Recommended: **pnpm when available, but every script must also run through `npx`**
  - Answer:
- **B2.** Node version target — 20, 22, or 24?
  - Recommended: **>= 20 (dev machine has 24)**
  - Answer:
- **B3.** Is Docker installed on the target machine? (It was not detected.) Should local Postgres be provided via (a) Docker Compose, (b) an external/cloud Postgres, or (c) both documented?
  - Recommended: **both documented; Docker optional**
  - Answer:
- **B4.** Is there an existing Postgres instance/URL to use for local dev?
  - Answer:
- **B5.** Should the repo be a monorepo (pnpm workspaces) or a single app?
  - Recommended: **single app**
  - Answer:

---

## C. Deployment Targets **[blocking]**

- **C1.** Confirm targets: `node` (VPS/Docker), `vercel`, and `cloudflare` — all selectable at build time?
  - Recommended: **yes, `DEPLOY_TARGET` selects**
  - Answer:
- **C2.** Which target is the **primary** one the README/docs lead with?
  - Recommended: **node (self-hosted/VPS)**
  - Answer:
- **C3.** For Cloudflare: Workers or Pages? (Astro adapter is the same but config differs.)
  - Recommended: **Workers (via `@astrojs/cloudflare`)**
  - Answer:
- **C4.** For Cloudflare DB: use **Hyperdrive** in front of Postgres (recommended, one schema), or D1 (second schema)?
  - Recommended: **Hyperdrive**
  - Answer:
- **C5.** For Vercel Postgres: plain `postgres.js` pooled connection, or Neon serverless driver?
  - Recommended: **postgres.js pooled (portable); document Neon as an option**
  - Answer:
- **C6.** Do you have cloud accounts already (Cloudflare R2, Upstash, Resend, OAuth apps), or should the boilerplate ship with placeholders + setup guides?
  - Recommended: **placeholders + setup guides**
  - Answer:

---

## D. Database & Data Layer **[blocking]**

- **D1.** Confirm **single Postgres dialect** everywhere (no D1 dual-schema).
  - Recommended: **yes**
  - Answer:
- **D2.** Primary keys — UUID v4, UUID v7, or bigserial?
  - Recommended: **UUID v7 (time-sortable) or v4; pick one** — preference?
  - Answer:
- **D3.** Soft delete on domain tables, or hard delete?
  - Recommended: **soft delete (`deletedAt`) on `items`**
  - Answer:
- **D4.** Should `items.status` be a Postgres enum or a text + check? Any status values beyond `todo | in_progress | done`?
  - Recommended: **enum `todo | in_progress | done`**
  - Answer:
- **D5.** Seeding — `drizzle-seed` with default test user + ~20 items? Any specific seed accounts/emails wanted?
  - Recommended: **yes; `test@example.com`**
  - Answer:
- **D6.** Migration strategy — generate SQL files committed to repo (standard) and also push for dev?
  - Recommended: **generate + commit; `db:push` for quick dev**
  - Answer:
- **D7.** Any additional domain tables beyond auth + items + files?
  - Recommended: **none**
  - Answer:
- **D8.** Timestamps — `timestamp with time zone` everywhere, `createdAt`/`updatedAt` auto-managed?
  - Recommended: **yes, timestamptz**
  - Answer:

---

## E. Authentication & Authorization **[blocking]**

- **E1.** Methods — email/password + Google + GitHub? Add or remove any (Discord, magic link, passkeys)?
  - Recommended: **email/password + Google + GitHub**
  - Answer:
- **E2.** 2FA — TOTP (authenticator app) with backup codes? Add email OTP?
  - Recommended: **TOTP + backup codes**
  - Answer:
- **E3.** Email verification required before login, or optional?
  - Recommended: **required in production, toggleable in dev**
  - Answer:
- **E4.** Password reset flow via email — yes?
  - Recommended: **yes**
  - Answer:
- **E5.** Session duration / refresh behavior — defaults from Better-Auth, or custom (e.g., 7 days, extended refresh)?
  - Recommended: **Better-Auth defaults, documented**
  - Answer:
- **E6.** Roles/RBAC — none, `user`/`admin`, or full roles table?
  - Recommended: **`user`/`admin` enum for future-proofing**
  - Answer:
- **E7.** Organization/multi-tenancy — confirmed out of scope?
  - Recommended: **out of scope**
  - Answer:
- **E8.** Should OAuth account linking (same email across providers) be enabled?
  - Recommended: **enabled, trusted providers documented**
  - Answer:
- **E9.** Cookies — `SameSite=Lax`, `httpOnly`, `Secure` in prod. Confirm.
  - Recommended: **yes**
  - Answer:

---

## F. API & RPC **[blocking]**

- **F1.** Confirm Hono RPC via `hc<AppType>` end-to-end and Zod validation.
  - Recommended: **yes**
  - Answer:
- **F2.** Pagination style for `GET /items` — offset/limit, cursor, or both?
  - Recommended: **cursor-based (id + createdAt), with limit**
  - Answer:
- **F3.** Error shape — `{ error: { code, message } }`. Any request ID / field errors included?
  - Recommended: **include `requestId` and optional `fieldErrors`**
  - Answer:
- **F4.** API versioning — none (rely on RPC types), `/api/v1`, or header-based?
  - Recommended: **none for v1**
  - Answer:
- **F5.** Rate limit responses — 429 with `Retry-After` header?
  - Recommended: **yes**
  - Answer:
- **F6.** Any endpoints beyond `me`, `items`, `storage`, `auth`?
  - Recommended: **none**
  - Answer:

---

## G. Frontend **[blocking for UI work]**

- **G1.** Astro rendering mode — `output: 'server'` (SSR) with islands, or `hybrid`, or static where possible?
  - Recommended: **`server` with selective prerender**
  - Answer:
- **G2.** Styling — Tailwind v3 or v4? shadcn/ui confirmed?
  - Recommended: **Tailwind (version per current shadcn support) + shadcn/ui**
  - Answer:
- **G3.** Theming — light only, dark only, or light/dark toggle?
  - Recommended: **light/dark toggle with system preference**
  - Answer:
- **G4.** Any specific design direction (dashboard style, landing page, brand colors/fonts)?
  - Recommended: **clean dashboard; palette neutral; you supply brand later**
  - Answer:
- **G5.** State split — TanStack Query for server state, Zustand for UI state. Confirm; any additional global state?
  - Recommended: **confirmed; no additional global state**
  - Answer:
- **G6.** Forms — React Hook Form + Zod resolver. Confirm.
  - Recommended: **yes**
  - Answer:
- **G7.** Landing page content — minimal hero + auth links, or full marketing page?
  - Recommended: **minimal landing + dashboard**
  - Answer:
- **G8.** Icons — Lucide React. Confirm.
  - Recommended: **yes**
  - Answer:
- **G9.** Should the AI `taste-skill` influence the frontend design process? (Installed via `npx skills add Leonxlnx/taste-skill`.)
  - Recommended: **yes, applied to landing/dashboard design**
  - Answer:

---

## H. Storage **[blocking for upload feature]**

- **H1.** Confirm Cloudflare R2 presigned direct upload (server presign, browser PUT).
  - Recommended: **yes**
  - Answer:
- **H2.** Max file size default (10 MB?) and allowed MIME types?
  - Recommended: **10 MB; images + PDFs by default, configurable**
  - Answer:
- **H3.** Public bucket or private with signed GET URLs?
  - Recommended: **private; signed GET where needed**
  - Answer:
- **H4.** Should uploads be scoped per user (`users/{userId}/...` keys)?
  - Recommended: **yes**
  - Answer:
- **H5.** Image processing (thumbnails, optimization) — in scope or out?
  - Recommended: **out of scope**
  - Answer:
- **H6.** Orphan cleanup for `pending` files never confirmed — cron/manual/out of scope?
  - Recommended: **documented manual cleanup; out of scope for automation**
  - Answer:

---

## I. Email **[blocking for auth flows]**

- **I1.** Provider — Resend confirmed?
  - Recommended: **yes**
  - Answer:
- **I2.** Templates needed — verify email, reset password, 2FA enabled, welcome? Others?
  - Recommended: **verify, reset, 2FA-enabled, welcome**
  - Answer:
- **I3.** From address / domain — placeholder or a real domain you already own?
  - Recommended: **placeholder `noreply@example.com`, documented**
  - Answer:
- **I4.** Dev behavior — send via Resend test mode, log-only, or Mailpit/ethereal?
  - Recommended: **console log when `RESEND_API_KEY` is absent; real send when present**
  - Answer:

---

## J. Security **[blocking]**

- **J1.** CSP strictness — strict (nonce-based) or standard allowlist?
  - Recommended: **standard allowlist, nonce-ready**
  - Answer:
- **J2.** Rate limits — default values for anonymous vs authenticated, and per sensitive route (auth)?
  - Recommended: **anon 60/min, auth 300/min, auth-sensitive 10/min — confirm**
  - Answer:
- **J3.** CORS — strict `CORS_ORIGINS` allowlist with credentials. Confirm.
  - Recommended: **yes**
  - Answer:
- **J4.** Input sanitization approach — Zod trim/strip on all write schemas; HTML sanitizer for any rich text?
  - Recommended: **Zod strip/trim; no rich text for now**
  - Answer:
- **J5.** Secret scanning — Gitleaks pre-commit confirmed? Husky + lint-staged?
  - Recommended: **yes**
  - Answer:
- **J6.** Supply chain — `pnpm audit` + Trivy in CI confirmed?
  - Recommended: **yes**
  - Answer:
- **J7.** Any compliance requirement (GDPR, SOC2, etc.) the boilerplate should acknowledge?
  - Recommended: **none; document privacy basics only**
  - Answer:

---

## K. Testing & QA **[blocking for CI]**

- **K1.** Confirm Vitest + React Testing Library for unit/integration.
  - Recommended: **yes**
  - Answer:
- **K2.** Confirm Playwright for E2E + `@axe-core/playwright` for a11y.
  - Recommended: **yes**
  - Answer:
- **K3.** Minimum coverage threshold for CI (none, 60%, 80%)?
  - Recommended: **no hard gate initially; report coverage**
  - Answer:
- **K4.** Lighthouse CI in scope? Which pages (landing, login, dashboard)?
  - Recommended: **yes; landing + dashboard**
  - Answer:
- **K5.** Should E2E run against a disposable Postgres in CI (service container)?
  - Recommended: **yes, Postgres service container**
  - Answer:
- **K6.** CI provider — GitHub Actions confirmed? Any self-hosted runner constraints?
  - Recommended: **GitHub Actions, ubuntu-latest**
  - Answer:

---

## L. Observability **[could default]**

- **L1.** Logging — Pino JSON. Any log destination (stdout only, file, aggregator)?
  - Recommended: **stdout only**
  - Answer:
- **L2.** Error tracking — Sentry only when `SENTRY_DSN` set. Any OTel collector target?
  - Recommended: **Sentry hook, OTel no-op**
  - Answer:
- **L3.** Should analytics (PostHog/Umami) be included?
  - Recommended: **out of scope**
  - Answer:
- **L4.** Health/readiness endpoint (`/api/health`) wanted?
  - Recommended: **yes, `/api/health`**
  - Answer:

---

## M. AI Context & Agents **[blocking]**

- **M1.** Confirm `AGENTS.md` as single source of truth, with a **Project Context** block at the top (purpose + deploy targets first).
  - Recommended: **yes**
  - Answer:
- **M2.** `CLAUDE.md` — pointer only, or pointer + purpose/deploy two-liner?
  - Recommended: **pointer + purpose/deploy two-liner**
  - Answer:
- **M3.** `.cursorrules` — how minimal? (3 lines pointer?)
  - Recommended: **3 lines**
  - Answer:
- **M4.** Which subagents in `.opencode/agent/`? Proposed: `architect`, `backend`, `frontend`, `reviewer`, `security`, `guide`.
  - Recommended: **all six, including `guide`**
  - Answer:
- **M5.** The `guide` subagent — confirm responsibilities: onboarding the boilerplate user, answering "what/how/deploy/feature" questions, delegating code changes.
  - Recommended: **confirmed**
  - Answer:
- **M6.** Which project-local skills to author in `.opencode/skill/`? (The 24 from the original spec, or a trimmed set?)
  - Recommended: **the full set, one SKILL.md each**
  - Answer:
- **M7.** Which commands in `.opencode/command/`? Proposed: `/db-migrate`, `/review`, `/new-island`, `/deploy <target>`, `/index-code`.
  - Recommended: **all five**
  - Answer:
- **M8.** Install `npx skills add Leonxlnx/taste-skill` — confirm running it, and whether the result is committed (skills are usually gitignored or vendored?).
  - Recommended: **run it; commit what it produces if it is project-local**
  - Answer:
- **M9.** Should `AGENTS.md` be generated by an external tool (e.g. `agentsmd`), or hand-written?
  - Recommended: **hand-written**
  - Answer:

---

## N. Code Indexing (codegraph) **[blocking]**

- **N1.** Tool — colbymchenry/codegraph confirmed?
  - Recommended: **yes**
  - Answer:
- **N2.** Scope — **project-local inside `boilerplate/` only** (not global `~/.config/opencode`). Confirm.
  - Recommended: **project-local**
  - Answer:
- **N3.** Install via `npx @colbymchenry/codegraph install` + `codegraph init`? OK to also run it during the build, or document only?
  - Recommended: **run during build**
  - Answer:
- **N4.** `.codegraph/` gitignored, or committed for CI/pre-indexed use?
  - Recommended: **gitignored**
  - Answer:
- **N5.** Should the `guide` subagent and `AGENTS.md` instruct agents to prefer `codegraph_explore` over grep/read?
  - Recommended: **yes**
  - Answer:
- **N6.** Re-index policy — auto-sync (built-in watcher) sufficient, or add a git hook to re-index on checkout?
  - Recommended: **auto-sync sufficient**
  - Answer:

---

## O. Documentation **[blocking]**

- **O1.** README scope confirmed: intro, features, tech stack, quick start, deploy overview, structure, scripts, AI context, testing, license?
  - Recommended: **yes**
  - Answer:
- **O2.** Separate `docs/` guides confirmed — which ones? (See list below; add/remove.)
  - Recommended: **getting-started, architecture, authentication, database, storage, security, deployment-node, deployment-vercel, deployment-cloudflare, testing, troubleshooting, ai-agents**
  - Answer:
- **O3.** Should docs include architecture diagrams (Mermaid) and screenshots?
  - Recommended: **Mermaid diagrams yes; screenshots added later**
  - Answer:
- **O4.** Should there be a `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`?
  - Recommended: **SECURITY.md + CONTRIBUTING.md; CHANGELOG generated later**
  - Answer:
- **O5.** Should `.env.example` be fully commented and cross-linked to guides?
  - Recommended: **yes**
  - Answer:

---

## P. Process & Repo Hygiene **[could default]**

- **P1.** Git branch strategy — trunk-based (main + short-lived branches) or Git Flow?
  - Recommended: **trunk-based with conventional commits**
  - Answer:
- **P2.** Commit message convention — Conventional Commits? Commitlint enforced?
  - Recommended: **Conventional Commits; commitlint optional**
  - Answer:
- **P3.** Should the initial commit already include the generated `.opencode/` layer, or add it later?
  - Recommended: **include in initial scaffolding**
  - Answer:
- **P4.** `.gitignore` scope — standard Node/Astro/Drizzle + `.codegraph/` + `.env*` (keep `.env.example`). Any extras?
  - Recommended: **as described**
  - Answer:
- **P5.** Should the repo be published to a remote (GitHub), and under what org/name?
  - Recommended: **local only for now**
  - Answer:

---

## Summary of Recommended Defaults

If you reply `default` to all, the build will use:

- Full production boilerplate; `items`/`files` deletable demo; English docs; MIT license.
- pnpm-when-available, everything runnable via `npx`; Node >= 20; Docker optional.
- Targets: node (primary), Vercel, Cloudflare Workers + Hyperdrive; placeholders + setup guides.
- Postgres everywhere; UUID v7; soft delete; enum status; drizzle-seed.
- Email/password + Google + GitHub, TOTP + backup codes, required verification in prod, reset flow, `user`/`admin` enum.
- Hono RPC + Zod; cursor pagination; `{ error: { code, message, requestId, fieldErrors? } }`.
- Astro `server` + islands; Tailwind + shadcn/ui; light/dark toggle; TanStack Query + Zustand; RHF + Zod.
- R2 presigned direct upload; 10 MB; images + PDFs; private bucket; per-user keys.
- Resend; verify/reset/2FA/welcome templates; log-only without API key.
- Standard CSP allowlist; rate limits anon 60/min, auth 300/min, auth-sensitive 10/min; strict CORS; Gitleaks; audit + Trivy.
- Vitest + RTL; Playwright + axe; no hard coverage gate; Lighthouse on landing + dashboard; Postgres service container in CI; GitHub Actions.
- Pino stdout; Sentry when configured; `/api/health`.
- `AGENTS.md` canonical with Project Context header; `CLAUDE.md` pointer + two-liner; `.cursorrules` 3 lines.
- Subagents: architect, backend, frontend, reviewer, security, guide. Full skill set. Commands: /db-migrate, /review, /new-island, /deploy, /index-code.
- codegraph project-local, gitignored, agents prefer `codegraph_explore`.
- README + 12 docs guides + SECURITY.md + CONTRIBUTING.md; Mermaid diagrams.
- Trunk-based, Conventional Commits, AI layer in initial commit.
