---

name: hono-rpc
description: Type-safe Hono API consumed via hc<AppType> RPC. Use when adding or changing any /api route.
---

# Hono RPC

- App built in `src/server/index.ts`: basePath `/api`, `apiRoutes` chain (`.route("/health")`, `.route("/items")`, `.route("/storage")`, `.route("/me")`), `AppType` exported for the client (`src/lib/api-client.ts`: `hc<AppType>("/api")`).
- INVARIANT: new routes extend the `apiRoutes` chain, never the basePath app — otherwise RPC types diverge from served routes. Route modules live in `src/server/routes/`.
- Client calls follow `src/features/items/api.ts`: `api.items.$get/$post`, `api.items[":id"].$patch/$delete`; check `res.ok`, then read `body.items`/`body.item`.
- `/auth/*` on the same app is the Better-Auth handler (`auth.handler`), not part of `apiRoutes`.
