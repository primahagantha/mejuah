# AI Agents

How the AI context layer fits together: checked-in rules, OpenCode agents/skills/commands, the guide subagent, codegraph, taste-skills, and the Lighthouse tuning note.

## Rule Files Split

- `AGENTS.md` — canonical. Architecture, file boundaries, commands, coding and security rules, the `apiRoutes` invariant, the commit convention, the release flow, agent playbooks, decision records, and the Codegraph note. Edit this one when rules change.
- `CLAUDE.md` — pointer to `AGENTS.md` plus the non-negotiables (commit convention, `apiRoutes` invariant, `validationHook`, headless E2E, the pre-handoff gate). Keeps Claude Code oriented without duplicating rules.
- `.cursorrules` — same pointer with the hard rules inline (strict TS, no `any`, Biome, Zod validation, no server secrets on the client, Conventional Commits).

## `.opencode/` Contents

- `agent/` — six subagents: `architect` (design), `backend` (Hono/Drizzle), `frontend` (Astro islands), `reviewer` (code review), `security` (threat review), `guide` (answers how-to questions from these docs).
- `skill/` — 21 repo skills keyframing the stack: `hono-rpc`, `hono-security`, `drizzle-schema`, `drizzle-migrations`, `better-auth`, `r2-presign`, `resend-email`, `upstash-rate-limit`, `t3-env`, `zod-schemas`, `tanstack-query`, `zustand`, `astro-islands`, `vitest`, `playwright`, `axe-a11y`, `biome`, `docker`, `owasp-top-10`, `codegraph`, `semantic-commits`.
- `command/` — `/db-migrate` (safe migrate flow), `/review` (review pass), `/new-island` (scaffold an island + feature slice), `/deploy` (target-aware deploy), `/index-code` (re-index codegraph), `/commit` (Conventional Commit validated by commitlint), `/release` (semver bump + changelog + tag).

## Guide Subagent

The `guide` subagent (`.opencode/agent/guide.md`) is the conversational front door to this `docs/` folder. Point how-to questions at it before adding new docs — most answers already exist here.

## Codegraph

Structural search over the repo; `AGENTS.md` mandates explore-first (`codegraph_explore` before grep/read).

- Project-local install: `npx @colbymchenry/codegraph init` (no global install; the `install` script is NOT run — it would install globally).
- MCP wiring is manual: add the server config to the agent host after `init`.
- Keep the index fresh with `/index-code` (`codegraph init`); verify it covers `src/`, `tests/`, `drizzle/`, `scripts/`. Re-index after large refactors.
- `.codegraph/` is gitignored — never commit the index.

## Taste-Skill Outcome

`.agents/skills/` holds 13 taste-skills (frontend design system variants such as `design-taste-frontend`, `minimalist-ui`, `gpt-taste`, `brandkit`, and siblings), pinned by `skills-lock.json` with source hashes. They are design references for islands and pages, not runtime code.

## Lighthouse CI Tuning Note

The `lighthouse` CI job builds the `node` target, serves `dist/server/entry.mjs`, waits on `http://localhost:4321`, and runs `@lhci/cli autorun` with `.lighthouserc.json` (`assert.preset: "lighthouse:no-pwa"`, one run over `/` and `/dashboard`). That preset can fail the pipeline on scores unrelated to your change. To relax: replace the preset with explicit `assertions` (e.g. `categories:performance: ["warn", { "minScore": 0.8 }]`) or raise `numberOfRuns` and average — then re-tighten once the baseline is green.
