# AI Agents, Skills & Token Hygiene

How the AI context layer fits together in **Mejuah Boilerplate**: checked-in rules, OpenCode agents/skills/commands, `.agents/skills/`, `GoogleChrome/modern-web-guidance`, codegraph indexing, and token budgeting.

## Rule Files Split

- **`AGENTS.md`** — canonical single source of truth kept **under 20 KB** (Antigravity Desktop silently truncates rules above 24,000 bytes). Covers stack, repo map, 8 load-bearing invariants, coding/security rules, skill routing, code indexing, commands, and release gate.
- **`CLAUDE.md`** — thin pointer to `AGENTS.md` plus non-negotiables (Conventional Commits, `apiRoutes`, `validationHook`, mandatory `modern-web-guidance`, headless E2E, pre-handoff gate).
- **`.cursorrules`** — thin pointer to `AGENTS.md` with hard rules inline.

## Mandatory External Web Standard

Before changing HTML, CSS, DOM, dark mode, SEO, or performance code, consult **`GoogleChrome/modern-web-guidance`**:

```sh
npx --yes modern-web-guidance@latest search "<topic>"
npx --yes modern-web-guidance@latest legacy-scan .
```

Optional install per harness: `npx skills add GoogleChrome/modern-web-guidance` or `agy plugin install https://github.com/GoogleChrome/modern-web-guidance`.

## `.opencode/` Contents

- **`agent/` (6):** `architect`, `backend`, `frontend`, `reviewer`, `security`, `guide`.
- **`command/` (7):** `/db-migrate`, `/review`, `/new-island`, `/deploy`, `/index-code`, `/commit`, `/release`.
- **`skill/` (32):**
  - Core stack, ops, a11y & perf (23): `astro-islands`, `axe-a11y`, `better-auth`, `biome`, `codegraph`, `docker`, `drizzle-migrations`, `drizzle-schema`, `hono-rpc`, `hono-security`, `owasp-top-10`, `playwright`, `r2-presign`, `resend-email`, `semantic-commits`, `t3-env`, `tanstack-query`, `upstash-rate-limit`, `vitest`, `wcag-a11y`, `web-perf-lighthouse`, `zod-schemas`, `zustand`.
  - SEO workflows (9, adapted from `every-app/open-seo`): `competitive-landscape`, `competitor-analysis`, `keyword-clustering`, `keyword-research`, `link-prospecting`, `local-seo`, `seo-audit`, `seo-coach`, `seo-project-setup`.

## `.agents/skills/` (25)

Mirrored to `agent/skills/` and `.claude/skills/`:

- Design & frontend systems (13): `brandkit`, `design-taste-frontend`, `design-taste-frontend-v1`, `full-output-enforcement`, `gpt-taste`, `high-end-visual-design`, `image-to-code`, `imagegen-frontend-mobile`, `imagegen-frontend-web`, `industrial-brutalist-ui`, `minimalist-ui`, `redesign-existing-projects`, `stitch-design-taste`.
- Shared auth, a11y, perf & SEO (12): `better-auth`, `wcag-a11y`, `web-perf-lighthouse`, plus the 9 SEO skills listed above.

> **Maintenance note:** edit stack skills inside `.opencode/skill/` and keep shared skills synced only when intentionally updating mirrors. Do not re-add full symbol dumps to `AGENTS.md`.

## Codegraph (Structural Indexing)

- Local install: `npx @colbymchenry/codegraph init` (never commit `.codegraph/`, it is gitignored).
- Freshness check: compare `.codegraph/codegraph.db` mtime against `src/` before trusting results. Run `/index-code` (`codegraph init`) after major refactors.
- When fresh, prefer `codegraph_explore` before blind grep/full-file reads to save tokens.

## Token-Saving Guidelines

1. Keep `AGENTS.md` under 20 KB so zero rules are silently truncated.
2. Search with `files_with_matches` / `count` first, then read targeted line ranges (<= 200 lines).
3. Delegate noisy audits, large log analysis, and bulk screenshot QA to subagents that return concise text summaries with `file:line` citations.
4. Batch independent shell commands and multi-file edits into single calls when your harness supports it.

## Lighthouse CI Note

`.lighthouserc.json` runs against `/`, `/login`, and `/signup` (`numberOfRuns: 1`, category assertions set to `warn`). Raise `numberOfRuns` to 3 and tighten thresholds once baselines stabilize on your production host.
