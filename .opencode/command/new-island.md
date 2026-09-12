---
description: Scaffold a new React island under src/islands/ wired to a feature slice.
---

# /new-island

Scaffold `$NAME` (PascalCase, e.g. `CommentsPanel`):

1. Create `src/islands/$NAME.tsx` — React 19 component, explicit prop/return types, no `any`, no `src/server/` imports. Model on `src/islands/ItemsDashboard.tsx`.
2. Create the feature slice `src/features/<name>/` (`api.ts`, `hooks.ts`, `store.ts`, `components/`, `index.ts`) — model on `src/features/items/`. Server state via TanStack Query + `src/lib/api-client.ts` (`hc<AppType>`); UI state via Zustand.
3. Embed in an Astro page (`src/pages/`) with the narrowest working directive (`client:load`, `client:idle`, or `client:visible`).
4. If it needs an endpoint, add it to the `apiRoutes` chain in `src/server/index.ts` (new module in `src/server/routes/`, Zod + `validationHook`, error envelope) before wiring the client.
5. Verify: `pnpm lint`, `pnpm typecheck`, `pnpm test`; cover changed routes with `pnpm test:a11y` when applicable.
