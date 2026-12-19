---

name: seo-project-setup
description: Populate a project's shared OpenSEO context — site scope, goals, positioning, competitors, key pages, and preferences — plus MCP checks and Search Console intake.
---

# SEO Project Setup (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/seo-project-setup/SKILL.md` (MIT). When the
OpenSEO MCP is not connected, store the same context as a short markdown brief in the repo or
workspace (site scope, goals, positioning, competitors, key pages, preferences) and use
`websearch`/`webfetch` plus the `playwright` skill for discovery. Never block setup on MCP
availability.

# OpenSEO SEO Project Setup

## Goal

Interview the user once about one website or SEO project, and store the answers in that project's shared context in OpenSEO with `update_project_context`. That context is read by every other skill, by SAM in the app, and by the user on the project's Context settings page — so it survives new sessions, new machines, and new agents. This is a context setup workflow, not a full audit.

## Tone

Be friendly, practical, and structured. Ask questions in small batches. Explain why each item matters only when useful. Do not overwhelm a beginner with jargon.

## Where the answers go

Two project-context MCP tools do all the writing. Both are free — they spend no credits.

- `get_project_context(projectId)`: everything already known about the project, plus a `missingSections` list.
- `update_project_context(projectId, updates)`: a list of patch ops. The ones this skill uses:
  - `{ section: "business_overview" | "current_goal" | "positioning" | "writing_preferences", content }`
  - `{ addCompetitors: [{ domain, name?, notes? }] }`
  - `{ addKeyPages: [{ url, role: "hub" | "spoke" | "money" | "other", topic?, notes? }] }`
  - `{ customSection: "<slug>", title?, content }` for anything that does not fit a typed section
  - `{ appendResearchLog: { summary } }` when this session spends credits

Write in batches as the interview progresses — do not hold every answer until the end. Sections are prose (~4,000 characters each), so a few tight paragraphs, not a transcript.

## Checklist

### 1. Verify OpenSEO MCP and resolve the project

Writes need a `projectId`, so do this first:

1. Use `whoami` if available.
2. Use `list_projects` to confirm the user can access projects.
3. Match the project to the website/domain they want to rank for.
4. If the project list is ambiguous, ask the user which project should be used.
5. If no project matches, offer to create one with `create_project`.
6. If the MCP is unavailable, tell the user to connect OpenSEO MCP; without it, nothing can be saved.

Do not run research tools just to test connectivity; `whoami` and `list_projects` are enough.

### 2. Read what is already there

Call `get_project_context`. Show the user a short summary of what OpenSEO already knows and what is missing. Confirm or correct existing entries rather than re-asking questions that are already answered — this skill is often re-run after another skill filled in part of the context.

### 3. Collect website scope

Ask for: primary website/domain, additional domains or subdomains, important products/services/categories/pages, target countries/languages, site stage (new, established, migrating, recovering), CMS or publishing workflow if relevant. Write the durable parts to `business_overview`.

### 4. Capture goals

Ask what the user wants from SEO (leads, signups, revenue, audience, awareness, recovery, specific pages) plus success metrics and timeframe. Turn vague goals into measurable ones. Write the result to `current_goal`.

### 5. Capture positioning and strategy context

Probe for audience, pain solved, differentiator, competitors and substitutes, strong opinions, best and bad-fit customers, converting content, and topics to avoid. Write to `positioning`; write voice, banned words, and avoided topics to `writing_preferences`.

### 6. Save competitors

Turn competitors and substitutes into `addCompetitors` entries, one row per domain with a short `notes` line. If the user is unsure who competes in search, `find_serp_competitors` on seed keywords will name them — confirm before saving, and log the spend.

### 7. Inventory key assets

Ask for or discover sitemap/URLs, content library, product pages, keyword lists, rank trackers, backlink/PR assets, and linkable assets (studies, templates, tools, datasets, calculators, opinions). Save the curated shortlist (10-30 URLs) with `addKeyPages` roles (`hub`/`spoke`/`money`/`other`).

### 8. Connect Google Search Console

Preferred (hosted): connect natively on the project's Integrations page and read live data with `get_search_console_performance`. Fallback (self-hosted or file preference): ask for CSV exports (queries/pages, last 3 and 16 months) under `gsc/` with names like `gsc/queries-last-3-months.csv`.

### 9. Set up a local folder only for file work

Project knowledge lives in OpenSEO, not on disk. A local folder is still useful for files: GSC CSVs, crawls, drafts, briefs, reports. Suggest `~/SEO/<company-or-site>/` with `gsc/`, `drafts/`, `reports/`. Do not create folders unless asked.

### 10. Recommend first workflow

- `seo-audit`: site exists, user wants what to fix first (especially beginners)
- `keyword-research`: needs ideas from seed topics
- `keyword-clustering`: has keywords or GSC data to map to pages
- `competitive-landscape`: market unclear
- `competitor-analysis`: known competitor to study
- `link-prospecting`: has a linkable asset or target page

## Output format

Use a checklist with statuses (| Step | Status | Notes | Next action |), then summarize MCP/project status, sites in scope, goals, positioning, competitors saved, key pages saved, Search Console status and files, missing sections, and recommended next workflow.

## Guardrails

- Keep setup lightweight; confirm facts before writing them.
- Do not pretend a GSC CSV exists unless visible; do not claim Search Console is connected unless `get_search_console_performance` confirms it.
- Log credit-spending steps in the research log.
- Overwriting a section replaces it: merge new answers into existing prose.
