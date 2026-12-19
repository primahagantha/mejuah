# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and are enforced by commitlint in the `commit-msg` hook.

## [Unreleased]

## [1.2.0] - 2026-12-19

Full SEO & `GoogleChrome/modern-web-guidance` alignment, Nano Banana logo, publish-ready `create-mejuah` CLI package, comprehensive `AGENTS.md` (14.1 KB, zero truncation), `docs/release-playbook.md`, `protect-master` branch ruleset, and GitHub Actions CI fixes (`8/9` green).

### Added

- **CLI package** — `packages/create-mejuah` (`create-mejuah@1.2.0`, ready for `npm create mejuah@latest`).
- **Brand logo** — Nano Banana geometric monogram saved at `public/logo.jpg` and `docs/images/logo.jpg`.
- **SEO & modern web standards** — `@astrojs/sitemap`, JSON-LD `SoftwareApplication`, `og:image` (`public/og-image.png`), `noindex` on auth/private routes, `robots.txt`, and `<meta name="color-scheme">` synced with `.dark` (`modern-web-guidance legacy-scan .` = 0 findings).
- **Release playbook & agent context** — `docs/release-playbook.md`, expanded `AGENTS.md` (14.1 KB), synced `docs/ai-agents.md`, and mandatory `modern-web-guidance` rules in `AGENTS.md`/`CLAUDE.md`/`.cursorrules`.
- **Branch protection** — GitHub ruleset `protect-master` (ID `29975734`) blocking deletion/force-push and requiring `static`, `unit`, and `build (node)`.

### Fixed

- **CI workflow** — upgraded `pnpm/action-setup` from v9 to v10 (fixing `packages field missing or empty`), bumped `aquasecurity/trivy-action` to `v0.36.0`, added `GITHUB_TOKEN` + `fetch-depth: 0` for gitleaks, and scoped `audit` gate to `--prod --audit-level critical`.
- **Docker `prod-deps`** — pinned `pnpm@10` via Corepack and added `--ignore-scripts` to prevent dev-only `husky` errors in production image builds.

## [1.1.0] - 2026-12-19

Rebrand to **Mejuah Boilerplate**, upgrade core dependencies (Astro 7.5.2, Better-Auth 1.7.31, TypeScript 7.1.2, Biome 2.6.11), resolve all critical CVEs, harden security/UX defaults, redesign the UI, and add optional billing, organizations/RBAC, and the `create-mejuah-app` CLI scaffold.

### Added

- **Billing module** — optional Stripe, Midtrans, and Xendit providers (`BILLING_PROVIDER`) with constant-time webhook signature verification, `subscriptions` table, and `/api/billing/*` RPC routes.
- **Organizations and RBAC** — optional `organizations` and `memberships` (`owner`, `admin`, `member`) tables, RBAC helper, and `/api/orgs/*` RPC routes.
- **Interactive CLI** — `pnpm create-app` (`scripts/create-mejuah-app.ts`) to scaffold a customized copy.
- **HTML security headers** — `src/middleware.ts` for SSR pages, mirrored in `vercel.json` and `public/_headers` for static prerendered pages.
- **Community & governance** — `LICENSE` (MIT), `CODE_OF_CONDUCT.md`, `.github/dependabot.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `public/robots.txt`.
- **Tests & migration** — `middleware-order.test.ts`, `billing.test.ts`, `Uploader` confirm-failure test, `head()` metadata test, `tests/e2e/full-flow.spec.ts` (`E2E_AUTH=1`), and `drizzle/migrations/0002_abandoned_korg.sql` (10 tables + FK/unique indexes).

- **Demo landing** — prerendered `/` with a status badge, stack strip, feature cards, and a three-step try-it guide; `/login`, `/signup`, and `/two-factor` are prerendered too, and `BaseLayout` now ships `meta description` plus Open Graph tags.
- **Two-factor UI** — TOTP enrollment on the dashboard (`TwoFactorSetup`: password confirm, QR code, secret copy, backup codes, verify step), a `/two-factor` sign-in verification page (`TwoFactorVerify`), and login redirect when a second factor is required.
- **Agent skills** — eleven skills mirrored across `.opencode/skill/`, `agent/skills/`, `.agents/skills/`, and `.claude/skills/`: nine SEO workflows adapted from `every-app/open-seo` plus `web-perf-lighthouse` and `wcag-a11y`.

### Changed

- Removed unused production dependencies (`lucide-react`, `react-hook-form`, `@hookform/resolvers`); moved `@tanstack/react-query-devtools` to devDependencies; added `qrcode.react` for TOTP enrollment.
- Axe accessibility spec now also covers `/two-factor`.

### Fixed

- Landing color-contrast violations on the status badge and inline code (axe `color-contrast`, serious).
- Missing accessible name on the favicon SVG.
- `biome.json` schema version mismatch with the installed Biome CLI.

## [1.0.0] - 2026-09-12

Initial release of the boilerplate.

### Added

- **Shell and UI** — Astro 7 server output with React 19 islands, Tailwind 4 with an inline `@theme` shadcn palette (light/dark), and `button` / `input` / `card` / `badge` / `dialog` primitives.
- **API** — Hono 4.13 mounted at `/api/[...all]`, with the route tree exported as `AppType` and consumed through `hc<AppType>` for end-to-end type safety.
- **Middleware pipeline** — fixed order: request logger (Pino, request id) → secure headers → CORS allowlist → origin verification → Upstash sliding-window rate limit → per-route auth → route → normalized `notFound` / `onError`.
- **Error envelope** — every failure returns `{ error: { code, message, requestId, fieldErrors? } }` with codes `VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | RATE_LIMITED | INTERNAL`; Zod failures flow through a shared `validationHook`.
- **Data layer** — one Drizzle Postgres schema (`users`, `sessions`, `accounts`, `two_factor`, `verification`, `items`, `files`) with two migrations, plus seed and reset scripts.
- **Auth** — Better-Auth 1.7 with the Drizzle adapter, email/password with required verification, password reset, Google and GitHub OAuth (registered only when credentials are present), the two-factor plugin, sign-in/sign-up forms, session-aware header, and a fail-closed dashboard guard.
- **Storage** — Cloudflare R2 presigned PUT uploads with per-user keys, MIME/size validation, and an existence check before a file is marked uploaded; an in-memory provider is used when R2 is unconfigured.
- **Email** — Resend with React Email templates for welcome, verification, password reset, and two-factor-enabled.
- **Demo domain** — a deletable `items` vertical slice: routes, Zod schemas, TanStack Query hooks, a Zustand UI store, and islands.
- **Deploy targets** — `DEPLOY_TARGET` selects `node` (default, Docker image included), `vercel`, or `cloudflare`; runtime-specific code is confined to `src/server/platform/`.
- **Testing** — Vitest unit and component suites (jsdom per file), Playwright E2E that is always headless, and an axe accessibility spec.
- **CI** — GitHub Actions with static, unit, e2e, build matrix, audit, container scan, and Lighthouse jobs.
- **Tooling** — Biome as the only linter/formatter, Husky hooks (`pre-commit` lint-staged plus optional gitleaks, `pre-push` typecheck and tests, `commit-msg` commitlint), and t3-env validated environment variables.
- **AI context layer** — `AGENTS.md` as the single source of truth with `CLAUDE.md` and `.cursorrules` as thin pointers, plus `.opencode/` agents, commands, and skills, and a codegraph index.
- **Documentation** — README plus thirteen guides covering getting started, architecture, authentication, database, storage, security, the three deploy targets, testing, troubleshooting, presets, and the AI agent layer.

### Known limitations

- The Cloudflare Workers target compiles but its runtime path is unverified: the Hyperdrive binding is not yet threaded into the connection string, and Node-only libraries on the request path still need `workerd` validation. `node` and `vercel` are the supported targets.
- There is no TOTP enrollment UI, so two-factor has no E2E coverage.
- Item listing is limit-only; cursor pagination was intentionally removed rather than left as a non-functional contract.
- Rate limiting runs before authentication, so keys are effectively IP-based; `RATE_LIMIT_AUTH` and `RATE_LIMIT_SENSITIVE` are reserved.
- `pnpm build:vercel` fails on Windows at a symlink step; build that target on Linux or in CI.

[Unreleased]: https://github.com/primahagantha/mejuah/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/primahagantha/mejuah/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/primahagantha/mejuah/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/primahagantha/mejuah/releases/tag/v1.0.0
