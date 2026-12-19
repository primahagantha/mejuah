---

name: zod-schemas
description: Zod validation with the shared validationHook. Use for any request/response schema.
---

# Zod Schemas

- Validate every write path with Zod 4. Every `zValidator(...)` from `@hono/zod-validator` takes the shared `validationHook` from `src/server/middleware/validation.ts` as its second hook argument — no exceptions.
- `validationHook` maps failures to `{ error: { code: "VALIDATION_ERROR", message, requestId } }` with 400 status, joining issues as `path: message`.
- Keep schemas co-located with their route module in `src/server/routes/`; reuse row types from `src/server/core/schema.ts` (`Pick`/`Partial` as in `src/features/items/api.ts` `UpdateItemInput`).
- `pnpm typecheck` must pass; no `any` in schemas or handlers.
