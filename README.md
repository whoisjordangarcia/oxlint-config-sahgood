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

Pick the preset for the project:

| Project                | `extends`                                                            |
| ---------------------- | -------------------------------------------------------------------- |
| Next.js app            | `./node_modules/oxlint-config-sahgood/oxlint/next.json`              |
| Vite / other React app | `./node_modules/oxlint-config-sahgood/oxlint/recommended-react.json` |
| TypeScript, no React   | `./node_modules/oxlint-config-sahgood/oxlint/recommended.json`       |

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "extends": ["./node_modules/oxlint-config-sahgood/oxlint/next.json"],
  "ignorePatterns": [".claude/**"]
}
```

Things `extends` does **not** carry over, so they belong in the project's own
file: `ignorePatterns` (gitignored files are skipped anyway), `env`,
`settings` and project-only `jsPlugins` (e.g. `eslint-plugin-drizzle`).

Why JSON and not `oxlint.config.ts`: oxc recommends the TS form for shared
packages, but it needs a Node build that can strip types (22.18+ with type
stripping), and the editor extension and every machine must agree. Extending
the JSON files by path works on any runtime with no setup.

### Philosophy

- **A rule is an error or it is off.** Warnings fail nothing, so nobody fixes
  them (borrowed from [t3code](https://github.com/pingdotgg/t3code)). The
  pre-commit hook still passes `--deny-warnings` as a backstop.
- **Categories `correctness`, `suspicious` and `perf` are on as errors**, plus
  the hand-picked rules below.
- **Every preset lists the full plugin set** (`eslint`, `oxc`, `unicorn`,
  `typescript`, …): setting `plugins` replaces Oxlint's defaults.
- **No nursery rules that can fail a commit**, except `no-unreachable-loop`.

### Presets

| File                            | What it does                                                               |
| ------------------------------- | -------------------------------------------------------------------------- |
| `oxlint/core.json`              | Categories + JS safety: strict equality, no param reassignment, no eval, … |
| `oxlint/typescript.json`        | Type-aware TS rules (turns on `typeAware`; needs `oxlint-tsgolint`)        |
| `oxlint/react.json`             | React, React Hooks / Compiler, jsx-a11y                                    |
| `oxlint/nextjs.json`            | Next.js rules (≈ `next/core-web-vitals`)                                   |
| `oxlint/next-typescript.json`   | typescript-eslint recommended (≈ `eslint-config-next/typescript`)          |
| `oxlint/recommended.json`       | core + typescript                                                          |
| `oxlint/recommended-react.json` | core + typescript + react                                                  |
| `oxlint/next.json`              | core + typescript + react + nextjs + next-typescript                       |

### Options tuned from real projects

| Rule                                     | Option                                                      | Why                                                                      |
| ---------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| `typescript/prefer-nullish-coalescing`   | `ignorePrimitives: { string: true }`                        | `a                                                                       |     | b`on strings is how an empty string falls back;`??` would change behaviour |
| `typescript/no-floating-promises`        | `node:test`'s `test`/`it`/`describe`/`suite` are known-safe | The runner tracks them; `void test(...)` was pure noise                  |
| `typescript/switch-exhaustiveness-check` | `considerDefaultExhaustiveForUnions`                        | A `default` covers huge external unions (e.g. Stripe's ~250 event types) |
| `jsx-a11y/no-redundant-roles`            | allow `role="list"` on `ul`/`ol`                            | Safari/VoiceOver drop list semantics under `list-style: none`            |
| `typescript/no-misused-promises`         | `checksVoidReturn.attributes: false`                        | `onClick={async () => …}` is fine in React                               |

### SEO and crawlability rules (`react.json`)

Search engines and AI answer engines (GPTBot, ClaudeBot, PerplexityBot) read the
server-rendered HTML, so markup that hurts screen readers hurts them too. These
`jsx-a11y` rules are errors in every React preset:

| Rule                                          | Catches                                                    |
| --------------------------------------------- | ---------------------------------------------------------- |
| `html-has-lang`, `lang`                       | Missing or invalid `<html lang>` (language detection)      |
| `heading-has-content`                         | Empty headings, which break the outline crawlers summarise |
| `anchor-has-content`, `anchor-is-valid`       | Links with no text or no real `href` (not crawlable)       |
| `anchor-ambiguous-text`                       | "click here" / "learn more" link text, which says nothing  |
| `alt-text`, `img-redundant-alt`               | Images without useful alt text                             |
| `iframe-has-title`, `no-distracting-elements` | Untitled embeds, `<marquee>`/`<blink>`                     |

Lint can't check metadata routes; the sahgood-setup skill's marketing-site
checklist covers `robots.ts`, `sitemap.ts`, `llms.txt` and JSON-LD.

Type-aware rules apply to JS files too (tsgolint infers types), so a plain-JS
project gets floating-promise and misused-promise checks as well.

### Rules turned off, and why

Measured against eight real projects; each of these was almost entirely
deliberate code rather than bugs (most match t3code's list):

| Rule                                                                                         | Why off                                                                        |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `typescript/no-unsafe-type-assertion`                                                        | Narrowing casts are intentional; `tsc` still checks compatibility              |
| `no-await-in-loop`                                                                           | Sequential awaits are usually on purpose (rate limits, ordering)               |
| `no-underscore-dangle`                                                                       | `_private` / `__test` names are a convention, not a bug                        |
| `unicorn/consistent-function-scoping`                                                        | Local helpers read better next to their use                                    |
| `typescript/consistent-return`                                                               | Conflicts with early `return;` in effects and handlers                         |
| `unicorn/no-array-sort`, `unicorn/no-array-reverse`                                          | Sorting a fresh array in place is fine                                         |
| `unicorn/prefer-add-event-listener`, `unicorn/prefer-set-has`, `oxc/no-map-spread`           | Style, not correctness                                                         |
| `typescript/no-unnecessary-boolean-literal-compare`, `…-type-conversion`, `…-type-arguments` | Style, not correctness                                                         |
| `typescript/no-unsafe-class-instance-assignment`, `typescript/unbound-method`                | Noisy with libraries and DOM APIs                                              |
| `typescript/no-redundant-type-constituents`, `typescript/no-meaningless-void-operator`       | Style, not correctness                                                         |
| `import/no-unassigned-import`                                                                | Flags `import "./globals.css"` and test setup imports                          |
| `import/no-named-as-default`                                                                 | False positive on packages like `clsx`                                         |
| `jsx-a11y/prefer-tag-over-role`                                                              | Custom widgets (`role="radio"`) legitimately use ARIA roles                    |
| `react/no-object-type-as-default-prop`                                                       | Noise; React Compiler handles memoization                                      |
| `oxc/no-async-endpoint-handlers`                                                             | Assumes Express; Fastify and others await async handlers by design             |
| `typescript/no-useless-default-assignment`                                                   | Errors on every file of a tsconfig without `strictNullChecks`                  |
| `react/exhaustive-effect-dependencies`                                                       | Duplicates `react-hooks/exhaustive-deps`, which existing disable comments name |

## Format: `oxfmt.config.ts`

```ts
import { defineConfig } from "oxfmt";
import { oxfmt } from "oxlint-config-sahgood";

export default defineConfig({
  ...oxfmt,
});
```

Settings: Prettier defaults (80 columns) with Tailwind class sorting and
`package.json` key sorting.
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
    "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": [
      "oxlint --fix --deny-warnings",
      "bun --bun oxfmt"
    ]
  }
}
```

With `--concurrent false` the tasks run in order: everything is formatted,
then JS/TS is lint-fixed **and formatted again**, because some fixes (e.g.
`curly` adding braces) change formatting. After a project's first format,
run `lint:fix` once: narrowing to 80 columns can split one-line `if`s.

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
that don't change the version are no-ops. Run results reach Discord through
the `ci.sahgood.com` webhook Worker (`whoisjordangarcia/ci-notify`), not a
workflow job.

## Migrating from eslint-config-jordangarcia

1. Remove `eslint`, `eslint-config-jordangarcia`, `eslint-config-next`,
   `prettier` and `prettier-plugin-tailwindcss`; delete `eslint.config.*` and
   `prettier.config.*`.
2. Add the files above.
3. If `.claude/worktrees` or other copies of the repo live inside it, add them
   to `ignorePatterns`.
4. If `tsconfig.json` sets `baseUrl`, remove it — tsgolint (TypeScript 7)
   rejects it; `paths` entries starting with `./` work without it.
5. Fix findings in this order: `format` → `lint:fix` → `format` → fix the rest
   by hand. Add any disable comment **after** formatting — the formatter can
   move the flagged expression off the line a `disable-next-line` points at.
6. Type-aware rules are wrong for files outside every tsconfig (e.g. tests
   excluded from it): include them, or turn the noisy rule off for that glob
   with a comment.
7. After the migration, run `oxlint --report-unused-disable-directives` once
   in a while: shared-config changes can make disable comments unnecessary.
8. `// eslint-disable` comments keep working; Oxlint honours them.
