---

name: biome
description: Biome lint and format, the repo's only toolchain. Use before every commit.
---

# Biome

- Biome 2 is the only linter/formatter: 2-space indent, double quotes, semicolons, line width 100 (`biome.json`); `noExplicitAny` is an error.
- `pnpm lint` (`biome check .`) must be clean; `pnpm format` (`biome check --write .`) fixes. Covers `ts,tsx,js,mjs,json,md` via lint-staged on pre-commit.
- Typecheck is separate: `pnpm typecheck` (`astro sync && tsc --noEmit`) — `astro check` is unusable here (repo is TS 7).
- Never introduce another linter/formatter.
