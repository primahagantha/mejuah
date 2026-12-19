---

name: playwright
description: Headless E2E with Playwright. Use for tests/e2e flows and cross-target smoke tests.
---

# Playwright

- Always headless (`headless: true` in `playwright.config.ts`); `--headed` is debug-only, never the default. Run: `pnpm test:e2e` (`playwright test`); specs in `tests/e2e/`.
- Exercise real user paths (login → items CRUD → upload) against `pnpm dev`/`pnpm preview`; seed via `pnpm db:seed`, isolate with `pnpm db:reset`.
- Keep selectors role-based and resilient; assert the API error envelope on failure paths (`VALIDATION_ERROR`, `UNAUTHORIZED`, `RATE_LIMITED`).
- Memory storage mode covers uploads without R2 credentials; gated third parties (OAuth, Resend) must be stubbed or skipped with a reason.
