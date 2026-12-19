---

## description: "Cut a semver release for this boilerplate: verify the gate, update CHANGELOG.md, then bump and tag."

# /release

Arguments: `patch` | `minor` | `major`. If the caller did not say which, derive it from the commits since the last tag (`git log --oneline $(git describe --tags --abbrev=0)..HEAD`): any breaking change → `major`, any `feat` → `minor`, otherwise `fix`/`perf` → `patch`. Docs/test/chore-only ranges do not warrant a release — say so and stop.

1. Verify the gate and report observed output. All four must pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`.
2. Update `CHANGELOG.md`: move entries out of `## [Unreleased]` into a new `## [X.Y.Z] - YYYY-MM-DD` section using Keep a Changelog headings (`Added`, `Changed`, `Fixed`, `Removed`, `Known limitations`). Update the link definitions at the bottom. Never release without a changelog entry.
3. Commit the changelog: `docs(release): prepare vX.Y.Z`.
4. Bump and tag: `pnpm release:patch` | `pnpm release:minor` | `pnpm release:major`. These call `npm version`, which writes `package.json`, creates the `chore(release): vX.Y.Z` commit, and creates the tag.
5. Report the new version and tag. Pushing the branch and tag is the human's call — do not push unless explicitly asked.

Never hand-edit the `version` field in `package.json`; the scripts keep the commit and tag in sync.
