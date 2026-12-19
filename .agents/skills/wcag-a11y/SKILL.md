---

name: wcag-a11y
description: Ship WCAG 2.2 AA interfaces on this boilerplate using axe-core automation plus targeted manual checks.
---

# wcag-a11y

Extends the `axe-a11y` skill (zero serious/critical violations via `pnpm test:a11y`) with the WCAG 2.2
AA checklist automation cannot cover. Use when shipping or changing any UI in `src/pages/`,
`src/layouts/`, `src/components/`, `src/islands/`, or `src/features/`.

## Automated gate (must pass)

- `pnpm test:a11y` (`tests/e2e/a11y.spec.ts`, `@axe-core/playwright`) over `/`, `/login`, `/signup`;
  extend the route list when adding pages, including authenticated routes with a seeded session.
- `web-perf-lighthouse` accessibility category as a second signal, never the only one.

## Manual checklist (WCAG 2.2 AA)

- Keyboard: every island action reachable and operable by keyboard alone, visible focus indicator on
  all interactive elements, no keyboard traps in dialogs (`src/components/ui/dialog.tsx`), skip link
  on content-heavy pages.
- Names and labels: every input has an associated label (not placeholder-only), icon-only buttons
  have accessible names, `AuthButtons` loading state is announced (`aria-live`) instead of silently
  swapping to session content.
- Contrast and motion: text contrast 4.5:1 (3:1 for large text) against both light and `.dark`
  token sets in `src/styles/global.css`; honor `prefers-reduced-motion` for any animation added to
  islands or layouts.
- Structure: one `h1` per page, heading order without skips, landmarks (`header`/`nav`/`main`/
  `footer`) from `Header.astro`/`Footer.astro`/`BaseLayout.astro`, page `title` and `meta`
  description unique per route.
- Forms and errors: `LoginForm`/`SignupForm` errors associated with fields (`aria-describedby`),
  failed submissions move focus to the error summary, success state is announced.

## Triage rule

Fix real barriers now. Document false positives inline with a reason; never blanket-disable
axe rules. Add a regression case to `tests/e2e/a11y.spec.ts` for every fixed violation.
