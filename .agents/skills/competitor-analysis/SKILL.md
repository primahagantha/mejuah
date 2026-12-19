---

name: competitor-analysis
description: Analyze one competitor's organic footprint, ranking keywords, content themes, backlinks, and gaps.
---

# Competitor Analysis (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/competitor-analysis/SKILL.md` (MIT). Without the
OpenSEO MCP, use `websearch`/`webfetch` for the competitor's content themes and page types plus the
`playwright` skill for page-level evidence. Separate tool-reported evidence from inference. For
market-level views across several domains, use `competitive-landscape` instead.

# OpenSEO Competitor Analysis

## Goal

Analyze one competitor deeply enough to decide what to learn from, avoid, counter-position against, or outrank. Use this for a named competitor.

## Required inputs

- `projectId`, competitor domain, user's domain (when comparing), optional topic/category/location/language.

## Project context

1. Call `get_project_context` first; saved competitors show prior conclusions.
2. If none saved, save the analyzed competitor (and confirm others, e.g. via `find_serp_competitors`) with `update_project_context`, then continue. Suggest `seo-project-setup` at the end.
3. Reuse research from the last 30 days; on finish, upsert the competitor note and append a research log entry.

## OpenSEO MCP tools

- `get_domain_overview`: baseline traffic and keyword count (both domains when comparing).
- `get_search_console_performance`: the user's real baseline when connected.
- `get_ranked_keywords`: exact keyword/URL/rank/intent/traffic rows (filter with `maxRank`, `minSearchVolume`, `excludeBrandTerms`, `resultTypes`).
- `get_backlinks_overview`: authority explanation for rankings.
- `find_serp_competitors`: validate search overlap of a user-supplied competitor.
- Local tools for Maps/local-pack competitors when location matters.
- `get_serp_results` / `research_keywords`: head-to-head SERPs and gap expansion.

## Workflow

1. `get_domain_overview` for the competitor (and the user's domain plus Search Console baseline when comparing).
2. `get_ranked_keywords` for the competitor (and the user, or lighter `get_serp_results` on shared terms).
3. Local evidence (`search_local_businesses`, `get_local_serp_results`, `get_google_business_questions`) before local-pack conclusions when relevant.
4. `find_serp_competitors` when the named competitor's overlap is unclear.
5. Group keywords into themes (product/category, alternatives/comparisons, tools/templates, guides, branded, local).
6. `get_backlinks_overview`, especially when authority explains rankings.
7. Head-to-head `get_serp_results` on important shared terms.
8. Actionable plan: strengths, vulnerabilities, pages/keywords to pursue, what to avoid copying.

## Output format

Competitor snapshot, biggest lesson, best opportunity; then a table (| Area | Competitor pattern | Evidence | OpenSEO opportunity |) plus keyword themes, working page types, backlink notes, SERP observations, and priority actions.

## Guardrails

- Filter for business fit; do not treat every competitor keyword as desirable.
- Do not infer page/content patterns from keyword rows alone; use SERP or web evidence.
- Do not infer local strength from national metrics alone.
- Recommend stronger angles, never copying content.
