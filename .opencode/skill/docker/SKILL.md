---

name: docker
description: Local Postgres and node-target containers via Docker. Use for dev DB and VPS parity.
---

# Docker

- Files: `docker/compose.yml` (local Postgres + app), `docker/Dockerfile` (node target image).
- `pnpm docker:up` (`docker compose -f docker/compose.yml up -d`) before `pnpm db:migrate`/`pnpm db:seed`; `pnpm docker:down` to stop.
- The `node` deploy target (`pnpm build:node`, `@astrojs/node`) is what the container runs — parity-check VPS behavior here, not on serverless.
- Never commit secrets; container env mirrors `.env.example` keys validated by `src/server/core/env.ts`.
