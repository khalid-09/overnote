import { defineConfig } from "tsdown";
import solid from "unplugin-solid/rolldown";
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
    },
    platform: "node",
    clean: true,
    // The server component renders the client one by its package path, so
    // the "use client" boundary stays a separate module instead of being
    // bundled into server code.
    deps: { neverBundle: ["overnote/react"] },
  },
  {
    // Browser code. Solid is a devDependency, so it is bundled in here and
    // apps using overnote never install it.
    ...shared,
    entry: {
      react: "src/react/index.ts",
      widget: "src/widget/index.ts",
    },
    platform: "browser",
    clean: false,
    // Rolldown drops module directives when bundling, so the React entry's
    // "use client" is put back at the top of its output file.
    banner: ({ fileName }) =>
      fileName === "react.js" ? { js: '"use client";' } : undefined,
    checks: { moduleLevelDirective: false },
    // The only dependencies allowed into the browser bundle. Anything else
    // fails the build instead of shipping by accident.
    deps: { onlyBundle: ["clsx", "@ui-sdk/core", "@ui-sdk/solid"] },
    plugins: [solid({ dev: false, hot: false, ssr: false }), inlineTailwind()],
  },
]);
