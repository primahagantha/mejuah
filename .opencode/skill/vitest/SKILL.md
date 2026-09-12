---
name: vitest
description: Unit and component tests with Vitest 5 plus RTL. Use for tests/unit changes.
---

# Vitest

- Runner: `pnpm test` (`vitest run`); watch: `pnpm test:watch`. Suites in `tests/unit/`, setup in `tests/setup.ts`, helpers in `tests/helpers/`, config in `vitest.config.ts` (jsdom + `@vitejs/plugin-react`).
- Cover: route handlers (error envelope + `validationHook` 400s), Zod schemas, stores (`src/features/*/store.ts`), hooks, email template rendering, storage `assertAllowed` paths.
- Mock the DB, R2/S3, Resend, and Upstash at boundaries; memory storage mode (`mode: "memory"`) exists for storage tests. No network in unit tests.
- Full suite must pass before a task is done; report the command and observed output.
