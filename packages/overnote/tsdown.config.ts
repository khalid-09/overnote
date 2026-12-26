import { defineConfig } from "tsdown";
import solid from "unplugin-solid/rolldown";
import { inlineMigrations } from "#build/inline-migrations";
import { inlineTailwind } from "#build/inline-tailwind";

const shared = {
  format: "esm",
  // package.json is "type": "module", so plain .js / .d.ts match its exports map.
  fixedExtension: false,
  dts: { generator: "oxc" },
} as const;

export default defineConfig([
  {
    ...shared,
    entry: {
      index: "src/index.ts",
      next: "src/next/index.ts",
      cli: "src/cli/index.ts",
    },
    platform: "node",
    clean: true,
    // Keeps the "use client" module out of the server bundle.
    deps: { neverBundle: ["overnote/react"] },
    plugins: [inlineMigrations()],
  },
  {
    // Solid is bundled here, so apps never install it.
    ...shared,
    entry: {
      react: "src/react/index.ts",
      widget: "src/widget/index.ts",
    },
    platform: "browser",
    clean: false,
    // Rolldown drops "use client" when bundling, so it's added back.
    banner: ({ fileName }) =>
      fileName === "react.js" ? { js: '"use client";' } : undefined,
    checks: { moduleLevelDirective: false },
    // Runs once both builds have written dist, so it sees the whole package.
    publint: "ci-only",
    attw: { enabled: "ci-only", profile: "esm-only", level: "error" },
    // Anything else fails the build instead of shipping by accident.
    deps: {
      onlyBundle: [
        "class-variance-authority",
        "clsx",
        "@medv/finder",
        "tailwind-merge",
        "@floating-ui/dom",
        "@floating-ui/core",
        "@floating-ui/utils",
        "@ui-sdk/core",
        "@ui-sdk/solid",
        "solid-js",
        "@solidjs/web",
        "@solidjs/signals",
      ],
    },
    // Without a list here, the Solid plugin adds one that leaves Solid out.
    inputOptions: { external: [] },
    plugins: [solid({ dev: false, ssr: false }), inlineTailwind()],
  },
]);
