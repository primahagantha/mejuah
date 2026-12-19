---

name: axe-a11y
description: Accessibility checks with axe-core on every route. Use when shipping or changing UI.
---

# axe-a11y

- Run: `pnpm test:a11y` (`playwright test tests/e2e/a11y.spec.ts`) using `@axe-core/playwright`. Zero serious/critical violations on changed routes.
- Build access in from the start: semantic landmarks (`header`/`nav`/`main`/`footer` per `src/components/` + `src/layouts/`), labels for every input, visible focus, keyboard-reachable islands, live regions for async updates (`src/islands/`).
- Triage rule: fix real barriers now; document false positives inline with a reason, never blanket-disable rules.
