---

name: web-perf-lighthouse
description: Measure web performance with Lighthouse CI and lab traces on this boilerplate, then fix the finding with the best cost-benefit ratio.
---

# web-perf-lighthouse

Run performance measurement the way this repo is wired: production build served over HTTP,
Lighthouse collection via `.lighthouserc.json`, lab traces via the `playwright` skill. Never measure
against `astro dev` and never claim a gate passed without running it.

## Baselines (2026-09-13, `DEPLOY_TARGET=node`, desktop, localhost, no throttling)

- `/`: LCP 74 ms (TTFB 6 ms), CLS 0.00. `/login`: LCP 80 ms, CLS 0.00.
- JS per route ~303-318 KB raw (~90-100 KB gzip); React entry 208 KB raw / 64 KB gzip dominates.
- Static assets (`/_astro/*`) serve `Cache-Control: public, max-age=31536000, immutable` + ETag from
  the Node adapter. HTML has no `Cache-Control` (correct for SSR) and no compression on the
  self-hosted path (verified: `Content-Encoding` empty on a 212 KB JS asset).

## Workflow

1. Build: `pnpm build:node` (or the target under test). Serve `dist/server/entry.mjs` on a free
   port with the full `.env` loaded plus `HOST`/`PORT`/`APP_URL`/`CORS_ORIGINS` overrides — plain
   `node` does not auto-load `.env`, and a partial env makes `/api/*` return 500.
2. Audit `/`, `/login`, `/signup` plus `/dashboard` (authenticated session required) with
   `npx @lhci/cli autorun` using `.lighthouserc.json`. Record all four category scores and the
   failing audits, not just the headline number.
3. For the heaviest route, capture a reload trace (playwright `performance_start_trace`) and read
   the `DocumentLatency`, `RenderBlocking`, and `NetworkDependencyTree` insights.
4. Fix in cost-benefit order: missing compression on `node` target, un-prerendered static pages,
   barrel imports inflating eager island chunks (`ItemsDashboard`), `tailwind-merge` reaching the
   client via `lib/utils.ts`, render-blocking CSS weight, then per-metric budgets.
5. Re-run the failing check only, then the full gate: `pnpm lint`, `pnpm typecheck`, `pnpm test`.

## Guardrails

- The repo's LHCI assertions are currently `warn`-only (`numberOfRuns: 1`, no per-metric or
  resource budgets, `/dashboard` unaudited). Treat them as advisory until thresholds are tuned;
  when tightening, prefer per-metric budgets (`largest-contentful-paint`,
  `cumulative-layout-shift`, `total-blocking-time`, `interaction-to-next-paint`) over raising the
  category score alone.
- Lab numbers are not field data: no CrUX coverage for template routes. Report lab vs field
  explicitly and never present localhost LCP as a production guarantee.
- Keep E2E headless always (`playwright.config.ts`); `--headed` is debug-only.
