---

name: astro-islands
description: Astro shell with React 19 interactive islands. Use when adding pages, layouts, or islands.
---

# Astro Islands

- Astro 7 shell; pages in `src/pages/`, layouts in `src/layouts/`, static UI in `src/components/`. Interactive UI is React 19 islands in `src/islands/` (`AuthButtons.tsx`, `ItemsDashboard.tsx`, `Uploader.tsx`).
- Use the narrowest `client:*` directive that works (`client:load` for auth-critical, `client:idle`/`client:visible` otherwise).
- Islands never import `src/server/` or server env; they call the API through `src/features/<name>/api.ts` (typed RPC, `src/lib/api-client.ts`).
- Adapter swaps by `DEPLOY_TARGET` in `astro.config.mjs` (`@astrojs/node` | `@astrojs/vercel` | `@astrojs/cloudflare`); build with `pnpm build:node|build:vercel|build:cloudflare`.
