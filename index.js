/**
 * oxlint-config-sahgood
 *
 * Shared Oxlint + Oxfmt settings for TypeScript + React projects.
 * Formerly eslint-config-jordangarcia.
 *
 * The JSON files are the source of truth:
 *   oxlint/core.json            core JS safety rules
 *   oxlint/typescript.json      type-checked TS rules (needs oxlint-tsgolint)
 *   oxlint/nextjs.json          Next.js + React + Hooks/Compiler + jsx-a11y
 *   oxlint/next-typescript.json typescript-eslint recommended (eslint-config-next/typescript)
 *   oxlint/recommended.json     core + typescript
 *   oxlint/next.json            everything, for Next.js apps
 *   format.json                 Oxfmt formatter settings
 *
 * This module exposes the same objects for oxlint.config.ts / oxfmt.config.ts.
 */
import coreSafety from "./oxlint/core.json" with { type: "json" };
import typescriptStrict from "./oxlint/typescript.json" with { type: "json" };
import nextjs from "./oxlint/nextjs.json" with { type: "json" };
import nextTypescript from "./oxlint/next-typescript.json" with { type: "json" };
import oxfmt from "./format.json" with { type: "json" };

export { coreSafety, typescriptStrict, nextjs, nextTypescript, oxfmt };

/** core + typescript */
export const recommended = { extends: [coreSafety, typescriptStrict] };

/** everything, for Next.js apps */
export const next = {
  extends: [coreSafety, typescriptStrict, nextjs, nextTypescript],
};

export default recommended;
