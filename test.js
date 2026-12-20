import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import config, {
  coreSafety,
  typescriptStrict,
  react,
  nextjs,
  nextTypescript,
  recommended,
  recommendedReact,
  next,
  oxfmt,
} from "./index.js";

const tsRules = typescriptStrict.rules;

describe("oxlint-config-sahgood", () => {
  it("default export is the recommended preset (core + typescript)", () => {
    assert.equal(config, recommended);
    assert.deepEqual(recommended.extends, [coreSafety, typescriptStrict]);
  });

  it("next preset layers everything for Next.js apps", () => {
    assert.deepEqual(next.extends, [
      coreSafety,
      typescriptStrict,
      react,
      nextjs,
      nextTypescript,
    ]);
    assert.deepEqual(recommendedReact.extends, [
      coreSafety,
      typescriptStrict,
      react,
    ]);
  });

  it("JSON presets extend files that exist", () => {
    for (const f of [
      "recommended.json",
      "recommended-react.json",
      "next.json",
    ]) {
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

  it("typescriptStrict turns on type-aware linting, for JS and TS alike", () => {
    assert.equal(typescriptStrict.options.typeAware, true);
    assert.equal(typescriptStrict.overrides, undefined);
  });

  it("typescriptStrict options come from real projects", () => {
    assert.deepEqual(tsRules["typescript/prefer-nullish-coalescing"][1], {
      ignorePrimitives: { string: true },
    });
    assert.deepEqual(
      tsRules["typescript/no-floating-promises"][1].allowForKnownSafeCalls[0]
        .package,
      "node:test",
    );
    assert.equal(
      tsRules["typescript/switch-exhaustiveness-check"][1]
        .considerDefaultExhaustiveForUnions,
      true,
    );
  });

  it("typescriptStrict catches floating promises and allows async onClick", () => {
    assert.equal(tsRules["typescript/no-floating-promises"][0], "error");
    assert.equal(
      tsRules["typescript/no-misused-promises"][1].checksVoidReturn.attributes,
      false,
    );
    assert.equal(tsRules["typescript/switch-exhaustiveness-check"][0], "error");
    assert.equal(tsRules["no-shadow"], "error");
  });

  it("react preset covers hooks, the React Compiler rules and a11y", () => {
    assert.equal(react.rules["react/rules-of-hooks"], "error");
    assert.equal(react.rules["react/purity"], "error");
    assert.ok(react.plugins.includes("jsx-a11y"));
  });

  it("every preset lists the full plugin set (plugins replace the defaults)", () => {
    for (const c of [
      coreSafety,
      typescriptStrict,
      react,
      nextjs,
      nextTypescript,
    ]) {
      for (const p of ["eslint", "oxc", "unicorn", "typescript"]) {
        assert.ok(c.plugins?.includes(p), `missing ${p}`);
      }
    }
  });

  it("a rule is an error or off: no warnings anywhere", () => {
    const json = JSON.stringify([
      coreSafety,
      typescriptStrict,
      react,
      nextjs,
      nextTypescript,
    ]);
    assert.equal(json.includes('"warn"'), false);
    assert.deepEqual(coreSafety.categories, {
      correctness: "error",
      suspicious: "error",
      perf: "error",
    });
  });

  it("presets carry no ignorePatterns or env (extends drops them)", () => {
    for (const c of [
      coreSafety,
      typescriptStrict,
      react,
      nextjs,
      nextTypescript,
    ]) {
      assert.equal(c.ignorePatterns, undefined);
      assert.equal(c.env, undefined);
    }
  });

  it("oxfmt keeps Prettier's 80-column width and sorts Tailwind + package.json", () => {
    assert.equal(oxfmt.printWidth, 80);
    assert.deepEqual(oxfmt.sortTailwindcss, {});
    assert.deepEqual(oxfmt.sortPackageJson, {});
  });

  it("every rule name is known to the installed oxlint", () => {
    // JSON, not the text listing: on GitHub Actions oxlint switches its
    // default output to the github annotation format.
    const oxlintBin = new URL("./node_modules/.bin/oxlint", import.meta.url)
      .pathname;
    const rules = JSON.parse(
      execFileSync(oxlintBin, ["--rules", "-f", "json"], { encoding: "utf8" }),
    );
    const known = new Set(
      rules.flatMap(({ scope, value }) => [
        value,
        `${scope}/${value}`,
        `${scope.replaceAll("_", "-")}/${value}`,
      ]),
    );
    const all = [
      coreSafety,
      react,
      nextjs,
      typescriptStrict,
      nextTypescript,
    ].flatMap((c) => [
      ...Object.keys(c.rules ?? {}),
      ...(c.overrides ?? []).flatMap((o) => Object.keys(o.rules)),
    ]);
    const unknown = all.filter((r) => !known.has(r));
    assert.deepEqual(unknown, []);
  });
  it("react preset turns on the SEO/crawlability jsx-a11y rules as errors", () => {
    for (const rule of [
      "jsx-a11y/html-has-lang",
      "jsx-a11y/lang",
      "jsx-a11y/heading-has-content",
      "jsx-a11y/anchor-has-content",
      "jsx-a11y/anchor-is-valid",
      "jsx-a11y/anchor-ambiguous-text",
      "jsx-a11y/iframe-has-title",
      "jsx-a11y/img-redundant-alt",
      "jsx-a11y/no-distracting-elements",
    ]) {
      assert.equal(react.rules[rule], "error", rule);
    }
  });
});
