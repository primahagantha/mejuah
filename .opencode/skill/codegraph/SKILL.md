---

name: codegraph
description: Structural code search over this repo. Use before grep/read for where and how questions.
---

# Codegraph

- Prefer `codegraph_explore` before grep/read for structural questions ("where is X?", "how does Y flow?"); treat returned source as read.
- Keep the index fresh with `/index-code` (`codegraph init`); verify it covers `src/`, `tests/`, `drizzle/`, `scripts/`.
- Do not commit `.codegraph/` (git-ignored). `AGENTS.md` also mandates codegraph-first exploration.
