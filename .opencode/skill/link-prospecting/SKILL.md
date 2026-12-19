---

name: link-prospecting
description: Find link prospects, discover contact paths, and draft outreach from SERPs and backlink signals.
---

# Link Prospecting (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/link-prospecting/SKILL.md` (MIT). Without the
OpenSEO MCP, discover prospects with `websearch` (resource pages, listicles, comparisons) and use
page fetches for contact discovery. Record only contacts actually found, with source URLs. Never
invent email addresses, handles, or names; never do spammy mass outreach.

# OpenSEO Link Prospecting

## Goal

Find realistic pages, sites, and authors that might reference the user's page, product, study, guide, or tool. OpenSEO for discovery, then web/search/browser tools for contact discovery.

## Required inputs

- `projectId`, user domain or target URL, linkable asset/page/product/study/tool/topic, optional competitors and market/location/language.

## Project context

1. Call `get_project_context` first; positioning supplies the cite-worthy claim, saved competitors supply backlink profiles to mine.
2. If `positioning` or competitors are empty, do minimal inline setup (confirm inferred values), save, then continue. Suggest `seo-project-setup` at the end.
3. Reuse research from the last 30 days; on finish, save the asset (`addKeyPages`) and useful competitors, plus a research log entry.

## OpenSEO MCP tools

- `get_serp_results`: ranking articles, listicles, resource pages, comparisons, publishers.
- `get_backlinks_overview`: competitor domain/page backlink patterns.
- `get_domain_overview` / `get_ranked_keywords`: qualify prospects and topical fit.
- Local tools for local partnership targets.
- `research_keywords`: expand prospecting queries.

## Prospecting query patterns

`<topic> resources`, `best <category> tools`, `<competitor> alternatives`, `<topic> statistics`, `<topic> guide`, `<topic> examples`, `<topic> templates`, `<topic> software`, `<topic> for <audience>`. At most 10 queries per `get_serp_results` call.

## Workflow

1. Clarify the asset and why someone would reference it.
2. Build 5-10 prospecting queries; run SERP batches.
3. Mine strongest competitors' backlink profiles first.
4. Local: nearby competitors, categories, and SERP evidence before chambers/associations/directories.
5. Filter: keep topical editorial pages (articles, directories, resource pages, comparisons, statistics, templates, curated lists); drop homepages, login pages, thin affiliates, spam, unrelated forums, and direct competitors (unless a comparison angle is valid).
6. Define the outreach angle per prospect (broken/missing resource, fresher data, useful tool/template, alternative inclusion, expert quote).
7. Find the best contact path per strong prospect (author page, contact page, guidelines, about/team, LinkedIn/X/Bluesky, newsletter masthead, public email in HTML/text, `Person`/`Organization` schema).
8. Draft 2-3 reusable outreach messages (resource inclusion, article update, alternative/comparison angle), personalizing by page and reason.

## Output format

Best angle, highest-priority prospect type, data limitations; then a table (| Prospect URL | Site/domain | Source | Relevance | Suggested angle | Contact path | Priority |); then the outreach drafts with contact sources or next discovery steps.

## Guardrails

- Attribute contact discovery to the web/search/browser source used, never to OpenSEO unless its tools returned it.
- Flag direct competitors and likely paid placements.
