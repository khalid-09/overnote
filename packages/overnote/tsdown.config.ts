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
  },
  {
    // The widget runs in the browser. Solid is a devDependency, so it is
    // bundled in here and apps using overnote never install it.
    ...shared,
    entry: {
      widget: "src/widget/index.ts",
    },
    platform: "browser",
    clean: false,
    plugins: [solid({ dev: false, hot: false, ssr: false }), inlineTailwind()],
  },
]);
