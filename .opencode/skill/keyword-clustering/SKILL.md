---

name: keyword-clustering
description: Cluster keywords by intent and map them to existing or proposed pages.
---

# Keyword Clustering (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/keyword-clustering/SKILL.md` (MIT). Without the
OpenSEO MCP, cluster from Search Console CSVs, saved lists, or `websearch` SERP overlap checks. SERP
intent wins over lexical similarity.

# OpenSEO Keyword Clustering

## Goal

Group keywords into page-level clusters and decide which existing or new page should target each cluster. This is a keyword mapping workflow, not just a semantic grouping exercise.

## Required inputs

- `projectId`
- A keyword list, saved keyword tag, seed topic, or target domain
- Optional existing URLs/pages to map against

Without provided keywords, use `list_saved_keywords`, `research_keywords`, or `get_ranked_keywords`.

## Project context

1. Call `get_project_context` first; saved key pages are the mapping targets.
2. This skill needs key pages; if none are saved, propose a shortlist (from site, audit, or Search Console), confirm, save via `addKeyPages`, then continue. Suggest `seo-project-setup` at the end.
3. Reuse research from the last 30 days instead of re-buying.
4. On finish, write back `addKeyPages` with each page's topic and append a research log entry.

## OpenSEO MCP tools

- `list_saved_keywords`, `research_keywords`, `get_ranked_keywords`: gather candidates.
- `get_search_console_performance` (`dimensions: ["query","page"]`): real query-to-page mapping and cannibalization evidence.
- `get_serp_results`: validate cluster membership via SERP overlap and intent.
- `get_local_serp_results`: Maps/local-pack intent for location clusters.
- `save_keywords`: tag final clusters only after confirmation.

## Workflow

1. Gather candidates (Search Console query+page rows, ranked keywords, or local evidence).
2. Remove duplicates, irrelevant terms, and terms needing a different product/audience.
3. Cluster around intent and page type: same SERP intent together; different intent, buyer stage, or SERP format split apart. Similar words alone never justify a cluster.
4. Check SERP overlap for borderline terms (small `get_serp_results` batch).
5. Assign each cluster to an existing URL, a proposed new page, or a do-not-target bucket.
6. Flag cannibalization (multiple pages, same intent); confirm from Search Console query+page rows when connected.
7. Ask before applying cluster tags.

## Output format

Mapping summary (cluster count, pages to create, pages to update, cannibalization issues), then a table (| Cluster | Primary keyword | Secondary keywords | Intent | Target page | Priority | Notes |), plus a page brief per cluster (page type, searcher problem, required sections, internal links, tag suggestion).

## Guardrails

- Under 10 usable terms: produce a simple map, not full clustering.
- Never replace tags broadly without explicit confirmation.
- Label targets as proposed when URL data is missing.
