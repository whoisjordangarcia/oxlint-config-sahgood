import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import config, {
  coreSafety,
  typescriptStrict,
  nextjs,
  nextTypescript,
  recommended,
  next,
  oxfmt,
} from "./index.js";

const tsRules = typescriptStrict.overrides[0].rules;

describe("oxlint-config-sahgood", () => {
  it("default export is the recommended preset (core + typescript)", () => {
    assert.equal(config, recommended);
    assert.deepEqual(recommended.extends, [coreSafety, typescriptStrict]);
  });

  it("next preset layers everything for Next.js apps", () => {
    assert.deepEqual(next.extends, [
      coreSafety,
      typescriptStrict,
      nextjs,
      nextTypescript,
    ]);
  });

  it("JSON presets extend files that exist", () => {
    for (const f of ["recommended.json", "next.json"]) {
      const { extends: ext } = JSON.parse(
        readFileSync(new URL(`./oxlint/${f}`, import.meta.url)),
      );
      for (const e of ext) {
        assert.ok(existsSync(new URL(`./oxlint/${e}`, import.meta.url)), e);
      }
    }
  });

  it("coreSafety enforces strict equality and no param reassignment", () => {
    assert.deepEqual(coreSafety.rules.eqeqeq, ["error", "always"]);
    assert.deepEqual(coreSafety.rules["no-param-reassign"], [
      "error",
      { props: false },
    ]);
  });

  it("typescriptStrict turns on type-aware linting for TS files only", () => {
    assert.equal(typescriptStrict.options.typeAware, true);
    assert.deepEqual(typescriptStrict.overrides[0].files, [
      "**/*.ts",
      "**/*.tsx",
      "**/*.mts",
      "**/*.cts",
    ]);
  });

  it("typescriptStrict catches floating promises and allows async onClick", () => {
    assert.equal(tsRules["typescript/no-floating-promises"], "error");
    assert.equal(
      tsRules["typescript/no-misused-promises"][1].checksVoidReturn.attributes,
      false,
    );
    assert.equal(tsRules["typescript/switch-exhaustiveness-check"], "error");
    assert.equal(tsRules["no-shadow"], "error");
  });

  it("nextjs preset enables the Next, React and a11y plugins", () => {
    assert.deepEqual(nextjs.plugins, ["nextjs", "react", "jsx-a11y", "import"]);
    assert.equal(nextjs.rules["react/rules-of-hooks"], "error");
  });

  it("oxfmt keeps Prettier's 80-column width and sorts Tailwind classes", () => {
    assert.equal(oxfmt.printWidth, 80);
    assert.deepEqual(oxfmt.sortTailwindcss, {});
  });

  it("every rule name is known to the installed oxlint", () => {
    const known = new Set(
      execFileSync("npx", ["oxlint", "--rules"], { encoding: "utf8" })
        .split("\n")
        .map((l) => l.trim().split(/\s+/).slice(-2))
        .filter((p) => p.length === 2)
        .flatMap(([scope, name]) => [
          name,
          `${scope}/${name}`,
          `${scope.replaceAll("_", "-")}/${name}`,
        ]),
    );
    const all = [coreSafety, nextjs, typescriptStrict, nextTypescript].flatMap(
      (c) => [
        ...Object.keys(c.rules ?? {}),
        ...(c.overrides ?? []).flatMap((o) => Object.keys(o.rules)),
      ],
    );
    const unknown = all.filter((r) => !known.has(r));
    assert.deepEqual(unknown, []);
  });
});
