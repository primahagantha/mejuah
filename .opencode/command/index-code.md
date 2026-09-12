---
description: Rebuild the codegraph index so structural search reflects the current tree.
---

# /index-code

Run from the repo root:

1. `codegraph init` (or `npx codegraph init` — every tool is npx-runnable, never require a global install).
2. Verify the index covers `src/`, `tests/`, `drizzle/`, `scripts/`.
3. Prefer `codegraph_explore` before grep/read for where/how structural questions; treat returned source as read.

Do not commit `.codegraph/` (git-ignored).
