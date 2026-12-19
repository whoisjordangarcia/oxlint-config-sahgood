# oxlint-config-sahgood

Shared [Oxlint](https://oxc.rs/docs/guide/usage/linter) + [Oxfmt](https://oxc.rs/docs/guide/usage/formatter)
config for TypeScript + React / Next.js projects. All lint and format settings
live here; projects only point at them.

Formerly `eslint-config-jordangarcia` (ESLint 9 flat config). Same rules,
now running on the Rust-based oxc toolchain, plus Prettier-compatible
formatting.

## Install

```bash
bun add -d oxlint-config-sahgood oxlint oxlint-tsgolint oxfmt
```

`oxlint-tsgolint` powers the type-aware rules (no-floating-promises,
switch-exhaustiveness-check, …).

## Lint: `.oxlintrc.json`

Next.js app:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "extends": ["./node_modules/oxlint-config-sahgood/oxlint/next.json"]
}
```

Any other TypeScript project:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "extends": ["./node_modules/oxlint-config-sahgood/oxlint/recommended.json"]
}
```

JSON config works on every runtime and in the editor extension. Project-only
rules (e.g. a `jsPlugins` entry for `eslint-plugin-drizzle`) go beside
`extends`.

### Presets

| File                          | What it does                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `oxlint/core.json`            | JS safety: strict equality, no param reassignment, no eval, prefer-const, …    |
| `oxlint/typescript.json`      | Type-aware TS rules (turns on `typeAware`)                                     |
| `oxlint/nextjs.json`          | Next.js, React, React Hooks / Compiler and jsx-a11y (≈ `next/core-web-vitals`) |
| `oxlint/next-typescript.json` | typescript-eslint recommended (≈ `eslint-config-next/typescript`)              |
| `oxlint/recommended.json`     | core + typescript                                                              |
| `oxlint/next.json`            | all of the above                                                               |

Oxlint's default `correctness` category stays on as well.

## Format: `oxfmt.config.ts`

```ts
import { defineConfig } from "oxfmt";
import { oxfmt } from "oxlint-config-sahgood";

export default defineConfig({
  ...oxfmt,
});
```

Settings: Prettier defaults (80 columns) with Tailwind class sorting.
`.oxfmtrc.json` has no `extends`, which is why this one is a TS file. Run it
as `bun --bun oxfmt` so the `.ts` config loads on any Node build.

## Scripts and pre-commit

```json
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "format": "bun --bun oxfmt",
    "format:check": "bun --bun oxfmt --check",
    "prepare": "husky"
  },
  "lint-staged": {
    "*": "bun --bun oxfmt --no-error-on-unmatched-pattern",
    "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": "oxlint --fix --deny-warnings"
  }
}
```

`.husky/pre-commit`:

```sh
bunx lint-staged --concurrent false
```

## JS API

For `oxlint.config.ts` users, the presets are also exported as objects:
`coreSafety`, `typescriptStrict`, `nextjs`, `nextTypescript`,
`recommended` (default), `next`, and `oxfmt`.

## Releasing

Bump `version` in `package.json` and merge to `master`. That's it.

`.github/workflows/publish.yml` runs on every push to `master`: it runs the
tests, lint and format check, and if that version isn't on npm yet it
publishes it (trusted publishing with provenance — no npm token stored in
GitHub) and creates the `vX.Y.Z` GitHub release with generated notes. Pushes
that don't change the version are no-ops.

## Migrating from eslint-config-jordangarcia

1. Remove `eslint`, `eslint-config-jordangarcia`, `eslint-config-next`,
   `prettier` and `prettier-plugin-tailwindcss`; delete `eslint.config.*` and
   `prettier.config.*`.
2. Add the files above.
3. If `tsconfig.json` sets `baseUrl`, remove it — tsgolint (TypeScript 7)
   rejects it; `paths` entries starting with `./` work without it.
4. `// eslint-disable` comments keep working; Oxlint honours them.
