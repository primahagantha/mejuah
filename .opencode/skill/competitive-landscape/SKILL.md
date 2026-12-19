---

name: competitive-landscape
description: Map SEO market leaders, winning content themes, keyword coverage, backlinks, and strategic gaps.
---

# Competitive Landscape (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/competitive-landscape/SKILL.md` (MIT). Without the
OpenSEO MCP, build the query set manually, inspect SERPs with `websearch`/page fetches, and size
domains from observable content depth and backlink evidence. Label small query sets as directional.
For a deep dive on one domain, use `competitor-analysis`.

# OpenSEO Competitive Landscape

## Goal

Answer: "Who is winning this SEO market, what content is working for them, and where are the openings?" Use this for market-level views across several competitors.

## Required inputs

- `projectId`, topic/seed keywords/market/user domain, optional known competitors and location/language.

## Project context

1. Call `get_project_context` first; saved competitors are the starting roster.
2. If none saved, confirm a shortlist (ask or infer via `find_serp_competitors`), save with `addCompetitors`, then continue. Suggest `seo-project-setup` at the end.
3. Reuse research from the last 30 days; on finish, confirm competitors (remove only entries you added that proved irrelevant) and append a research log entry.

## OpenSEO MCP tools

- `research_keywords` / `get_keyword_metrics`: build and validate a 5-10 query market set (mixed intent).
- `get_serp_results` (max 10 queries per call) / `find_serp_competitors`: find recurring ranking domains at scale.
- Local tools for local markets before synthesizing winners.
- `get_domain_overview` (top 3-5 recurring domains), `get_ranked_keywords`, `get_backlinks_overview` for sizing.
- `get_search_console_performance`: anchor the user's own position with first-party data when connected.

## Workflow

1. Define the market query set (informational, commercial, comparison, tool terms; neighborhood queries for local).
2. Validate with `get_keyword_metrics` + `find_serp_competitors` when the set is known.
3. Local evidence first for local markets; `get_serp_results` complements, never the sole local proof.
4. Identify recurring domains, grouped by type (direct competitors, publishers/media, marketplaces/directories, communities/forums, docs/resources).
5. Size leaders (`get_domain_overview`), pull their ranked keywords, compare backlinks where authority matters.
6. Synthesize patterns: content types, themes, SERP formats, local-pack signals, authority advantages, underserved angles.

## Output format

Market read (leaders, most winnable area, biggest barrier), then a table (| Domain | Type | Why they matter | Organic footprint | Winning themes | Weakness/gap |), plus query set, working formats, keyword/theme gaps, authority observations, and next workflows.

## Guardrails

- Distinguish SEO competitors from business competitors; label domain types clearly.
- Do not overstate estimated traffic; call small query sets directional.
- Distinguish organic-page winners from Maps/local-pack winners in local markets.
