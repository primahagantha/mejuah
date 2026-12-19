---

name: local-seo
description: Audit a Google Business Profile, compare it to local competitors, and map Maps visibility around a location.
---

# Local SEO (adapted from every-app/open-seo)

Source: `every-app/open-seo`, `plugins/openseo/skills/local-seo/SKILL.md` (MIT). Without the OpenSEO
MCP, audit from observable evidence: profile completeness, review volume/recency/replies, hours,
photos, website deep-links, and `websearch` for Maps/category signals. Never recommend review
gating, fake reviews, or keyword-stuffed business names. For national organic work use
`competitor-analysis` or `keyword-research`.

# OpenSEO Local SEO

## Goal

Work out why a business does or does not show up in Google Maps and the local pack near its customers, and what to fix first. Use when rankings depend on a physical location or service area.

## Required inputs

- `projectId`, business name (or `cid`/`placeId`), coordinate (derive from local rows; ask only when ambiguous), 1-3 customer-phrased keywords (not the brand name).

## Project context

1. Call `get_project_context` first; business and area decide keywords and radius.
2. If `business_overview` is empty, infer from the site, confirm in one question, save, then continue. Suggest `seo-project-setup` at the end.
3. Reuse research from the last 30 days; on finish, save website-linked local competitors (`addCompetitors`), correct `business_overview`, and append a research log entry.

## OpenSEO MCP tools

- `search_local_businesses`: nearby listings (`minRating`, `minReviews`, `isClaimed` filters); brand-name query with wide radius snapshots whole chains (category, rating, reviews, claimed status, coordinates, `cid`).
- `get_local_serp_results`: Maps/Local Finder rows near a coordinate (collect `cid`/`place_id` once, reuse).
- `get_business_profile` / `get_business_reviews` (queued `taskId` retries are free) / `get_local_rank_grid` (3x3 default; 5x5 only for genuinely wide areas) / `get_google_business_questions` / `get_business_updates` / `list_business_categories`.

## Workflow

1. Find the business (`search_local_businesses`, wide radius); multiple locations means a chain (snapshot all, deep-dive at most 1-3: all when 5 or fewer locations, otherwise ask with sensible defaults).
2. `get_local_serp_results` for the main keyword near the coordinate; record top 3-5 competitors and the user's row.
3. Compare category setup, reviews, hours, photos, and claimed status against the top two.
4. Sanity-check listing website links: deep-link to the location page, not a homepage or stale domain; hand broader on-page work to `run_site_audit`.
5. Compare review volume, recency, average rating, and owner replies.
6. Run `get_local_rank_grid` to separate storefront-only ranking from service-area ranking.
7. Add Q&A and posts only when basics are already competitive.
8. Prioritize: category and claim problems outrank posting cadence every time.

## Output format

Profile snapshot (one row per location for chains), where visibility drops off per the grid, the one fix for this week; then a table (| Signal | This business | Best competitor | Gap | Action |) covering categories, reviews, hours/completeness, listing links, grid coverage, Q&A and posting hygiene.

## Guardrails

- Confirm spend before 5x5 grids or multi-keyword grids: every point is a paid SERP call.
- Match businesses by `cid`/`place_id`, never by name alone.
- Read empty grid points with that point's `resultsCount` (full set means outranked; sparse means sparse SERP).
- Center the grid on the verified storefront coordinate; a wrong center is worse than no grid.
