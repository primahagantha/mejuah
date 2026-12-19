---

name: tanstack-query
description: Server state via TanStack Query 5 and typed RPC. Use for any data fetching or mutation.
---

# TanStack Query

- Shared client: `src/lib/query-client.ts` (`staleTime: 30_000`, `retry: 1`, `refetchOnWindowFocus: false`). Transport: `src/lib/api-client.ts` (`hc<AppType>`).
- Pattern per `src/features/items/`: `api.ts` wraps RPC (`listItems`, `createItem`, `updateItem`, `deleteItem` throwing `Error` on `!res.ok`), `hooks.ts` exposes `useQuery`/`useMutation` with query-key invalidation on success.
- Server state only — UI/ephemeral state belongs in Zustand (`store.ts`), never in the query cache.
- Test hooks with Vitest + RTL (`tests/unit/`); seed MSW/fixture data rather than hitting a live API.
