# AGENTS.md: oxlint-config-sahgood

Shared Oxlint + Oxfmt config for every Sahgood TypeScript project, published to npm. Public repo.

## Commands

- `bun run lint` · `bun run format` / `format:check` · `bun run test:unit` (`node --test`) · `bun run prepr`
- Bun is pinned by `packageManager`, Node by `.nvmrc`. There is no typecheck, build, E2E or knip: it ships JSON and one
  JS file.

## Before committing / before a PR

- `.githooks/pre-commit` (installed per worktree by `bun install`) runs oxfmt + oxlint on staged files, then unit tests.
  Never `--no-verify`.
- Run `bun run prepr` before a PR. PRs use `.github/pull_request_template.md`.

## Layout

- `oxlint/*.json`: the rules. `recommended.json`, `recommended-react.json` and `next.json` are the presets projects
  extend; the rest are layers they build on.
- `format.json`: Oxfmt options. `index.js` / `index.d.ts`: the same presets as objects, plus `oxfmt`.

## Rules and traps

- **Merging to `master` publishes** when `version` in `package.json` isn't on npm yet (`.github/workflows/publish.yml`).
  Bump `version` only when a release is intended.
- Rules are `error` or off, never `warn`. Record why a rule is off in the README.
- Try a rule change against a real project before releasing: every Sahgood repo picks it up.
- This repo's own `.oxlintrc.json` and `oxfmt.config.ts` use relative paths, since it can't depend on itself.

## Owner-only actions

Merging to `master`, npm settings and GitHub secrets: stop and ask.
