See `AGENTS.md` for the full project context, architecture, commands, coding and security rules, commit convention, release flow, agent playbooks, and decision records. It is the single source of truth — do not duplicate its content here.

Key facts: this is a fullstack boilerplate (Astro + Hono + Drizzle + Better-Auth + R2 + Resend + Upstash) that deploys to `node`, `vercel`, or `cloudflare` via `DEPLOY_TARGET`; `node` and `vercel` are the supported targets today.

Non-negotiables: Conventional Commits enforced by commitlint (never `--no-verify`); every new Hono route joins the `apiRoutes` chain in `src/server/index.ts`; every `zValidator` takes the shared `validationHook`; **for all web/UI/CSS/SEO work, consult `GoogleChrome/modern-web-guidance` first** (`npx modern-web-guidance@latest search` / `legacy-scan .`); E2E is always headless; run `pnpm lint`, `pnpm typecheck`, `pnpm test` before handing work back.
