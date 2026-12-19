# Release Gate & Version Bump Playbook

Complete release workflow for **Mejuah Boilerplate** (`primahagantha/mejuah`) and the companion npm package **`create-mejuah`**.

## 1. Branch Protection Ruleset (`protect-master`)

- Active ruleset ID: `29975734` ([view on GitHub](https://github.com/primahagantha/mejuah/rules/29975734))
- Protections enforced on `refs/heads/master`:
  - No branch deletion (`deletion`)
  - No force push (`non_fast_forward`)
  - Required passing status checks: **`static`**, **`unit`**, **`build (node)`**
  - Repository admin bypass allowed in `pull_request` mode only.

Always develop on a feature/fix branch and open a PR against `master`. Never push directly with `--force` or bypass Husky hooks with `--no-verify`.

## 2. Semantic Versioning Rules

Commit history follows [Conventional Commits](https://www.conventionalcommits.org/) enforced by `commitlint` in `.husky/commit-msg`.

| Commit Type                     | SemVer Bump                | Script               |
| :------------------------------ | :------------------------- | :------------------- |
| `fix:`, `perf:`                 | Patch (`1.1.0` -> `1.1.1`) | `pnpm release:patch` |
| `feat:`                         | Minor (`1.1.0` -> `1.2.0`) | `pnpm release:minor` |
| `feat!:`, `BREAKING CHANGE:`    | Major (`1.1.0` -> `2.0.0`) | `pnpm release:major` |
| `docs:`, `test:`, `chore:` only | No release needed          | —                    |

## 3. Pre-Release Gate Checklist

Every item below must pass before bumping the version:

```sh
pnpm lint                                          # Biome: 0 errors
pnpm typecheck                                     # astro sync + tsc --noEmit: 0 errors
pnpm test                                          # Vitest: all unit/component tests green
pnpm build:node                                    # Astro node build + sitemap-index.xml
pnpm build:cloudflare                              # Verify Cloudflare v15 compilation
pnpm test:e2e                                      # Playwright headless + axe-core green
pnpm audit --prod --audit-level critical           # 0 critical vulnerabilities
npx --yes modern-web-guidance@latest legacy-scan . # 0 findings on UI/web/SEO
```

Also verify manually:

- [ ] New Drizzle schema changes have a matching SQL file in `drizzle/migrations/` (`pnpm db:generate`).
- [ ] CI checks on the PR (`static`, `unit`, `build`, `e2e`, `lighthouse`, `audit`, `container`) are green.
- [ ] `.env.example` matches `src/server/core/env.ts` (no secrets committed).
- [ ] `CHANGELOG.md` has a dated section for the new version and valid GitHub compare URLs.
- [ ] `packages/create-mejuah/package.json` version is updated if CLI code changed.
- [ ] Working tree is completely clean (`git status` empty).

## 4. Executing a Release

1. Move entries from `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` in `CHANGELOG.md` and commit:

   ```sh
   git add CHANGELOG.md
   git commit -m "docs(changelog): prepare vX.Y.Z"
   ```
2. Bump version, create commit `chore(release): vX.Y.Z`, and tag `vX.Y.Z`:

   ```sh
   pnpm release:minor   # or release:patch / release:major
   ```
3. Push branch and tag:

   ```sh
   git push origin master --tags
   ```
4. Create the GitHub Release from the verified tag:

   ```sh
   gh release create vX.Y.Z --title "Mejuah Boilerplate vX.Y.Z" --notes-file CHANGELOG.md --verify-tag
   ```
5. Publish `create-mejuah` to npm (only when CLI changed; requires npm 2FA OTP):

   ```sh
   npm pack ./packages/create-mejuah --dry-run
   npm publish ./packages/create-mejuah --access public --otp=<6_DIGIT_CODE>
   ```

## 5. Rollback & Troubleshooting

- **Bad tag before push:** `git tag -d vX.Y.Z && git reset --hard HEAD~1`.
- **Published bad npm version:** never unpublish after 72h; release a patch fix (`pnpm release:patch`) and update the `latest` dist-tag (`npm dist-tag add create-mejuah@<good> latest`).
- **Windows `lint-staged` error ("command line is too long"):** split staged files into smaller commits (< 50–60 files per commit).
- **CI pnpm cache error ("packages field missing or empty"):** keep `pnpm/action-setup` pinned to `version: 10` to match `pnpm-workspace.yaml`.
