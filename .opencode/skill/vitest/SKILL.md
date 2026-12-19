---

name: vitest
description: Unit and component tests with Vitest 5 plus RTL. Use for tests/unit changes.
---

# Vitest

- Runner: `pnpm test` (`vitest run`); watch: `pnpm test:watch`. Suites in `tests/unit/`, setup in `tests/setup.ts`, helpers in `tests/helpers/`, config in `vitest.config.ts` (`environment: "node"` with `@vitejs/plugin-react`; component tests opt into jsdom per-file via `// @vitest-environment jsdom` as the first line — Vitest 5 removed environmentMatchGlobs).
- Cover: route handlers (error envelope + `validationHook` 400s), Zod schemas, stores (`src/features/*/store.ts`), hooks, email template rendering, storage `assertAllowed` paths.
- Mock the DB, R2/S3, Resend, and Upstash at boundaries; memory storage mode (`mode: "memory"`) exists for storage tests. No network in unit tests.
- Full suite must pass before a task is done; report the command and observed output.
