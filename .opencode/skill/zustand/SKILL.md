---

name: zustand
description: Client UI state via Zustand 5. Use for filters, panels, drafts, and other ephemeral state.
---

# Zustand

- UI state only (filters, selection, panel open, form drafts) in `src/features/<name>/store.ts` — see `src/features/items/store.ts`. Server state stays in TanStack Query.
- Small focused stores with explicit action names and typed state; no `any`. Select slices in components to avoid over-rendering.
- Persist only non-sensitive UI prefs; never tokens or server rows.
- Unit-test stores in `tests/unit/` with Vitest (set state, assert transitions).
