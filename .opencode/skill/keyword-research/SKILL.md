---

name: keyword-research
description: Discover keyword opportunities, evaluate metrics and SERPs, and save/tag promising terms.
---

# Keyword Research (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/keyword-research/SKILL.md` (MIT). Without the
OpenSEO MCP, approximate the workflow with `websearch` (SERP intent, competitors), page fetches for
SERP composition, and Search Console CSVs when available. Never invent volume or difficulty numbers;
mark unknowns as `unknown`.

# OpenSEO Keyword Research

## Goal

Turn seed topics into a prioritized keyword opportunity set using OpenSEO MCP data. The output should help the user decide what to target, what to save, and what to research next.

## Required inputs

- `projectId`
- One or more seed topics, products, pages, competitors, or audience problems
- Optional market/location/language

If `projectId` is missing, use `list_projects` first. If the target market/location/language is unclear and would materially affect keyword metrics, ask the user; otherwise use the MCP tool defaults.

## Project context

1. Call `get_project_context` first and ground the research in it.
2. This skill needs `business_overview` and `current_goal`. If either is empty, run a minimal inline setup, write back with `update_project_context`, then continue. Suggest `seo-project-setup` at the end for the rest.
3. Before spending credits, check the research log; reuse results from the last 30 days instead of re-buying.
4. On finish, write back durable findings and append a research log entry.

## OpenSEO MCP tools

- `research_keywords`: primary discovery (1-5 seeds per call, prefer 150 results).
- `get_keyword_metrics`: hydrate up to 700 keywords with volume, KD, intent, CPC, trends.
- `get_ranked_keywords`: exact ranking rows for a target domain or page.
- `get_search_console_performance`: first-party demand baseline when connected (high `rowLimit`, filter position 5-20 client-side), then hydrate with `get_keyword_metrics`.
- `get_serp_results`: inspect SERPs for top candidates, especially ambiguous intent.
- Local tools (`search_local_businesses`, `get_local_serp_results`, `get_google_business_questions`) for local topics.
- `list_saved_keywords` / `save_keywords`: avoid duplicates; save only after explicit confirmation.

## Workflow

1. Normalize seeds into distinct research angles. With Search Console connected, start from striking-distance queries (positions 5-20), hydrated with difficulty and intent.
2. For local SEO, identify business, location/service area, and categories first.
3. Call `research_keywords` for exploratory seeds (bulk calls when possible).
4. Hydrate with `get_keyword_metrics` before prioritizing.
5. Use `get_ranked_keywords` for domain/page-driven opportunity or competitor-owned terms.
6. Remove irrelevant, duplicate, branded-only, and off-intent terms.
7. Prioritize by practical opportunity: product/page fit, clear intent, reasonable difficulty, useful volume/CPC, winnable SERP, local-pack fit where relevant.
8. Inspect SERPs for high-potential or ambiguous keywords (small batches).
9. Present a shortlist plus a longer opportunity table.
10. Ask before saving; suggest concise tags (`topic:<topic>`, `intent:<intent>`, `page:<slug>`).

## Output format

Start with the highest-signal recommendation (best theme, top keywords, keywords to save, SERP risks/caveats), then a compact table (| Keyword | Intent | Volume | KD | CPC | Priority | Notes |), and end with next actions (clustering, brief, or save).

## Guardrails

- Do not invent metrics; write `unknown` when missing.
- Do not call `save_keywords` without explicit confirmation.
- Prefer business-fit and intent-fit over raw volume.
