import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    next: "src/next/index.ts",
    widget: "src/widget/index.ts",
  },
  format: "esm",
  // package.json is "type": "module", so plain .js / .d.ts match its exports map.
  fixedExtension: false,
  dts: { generator: "oxc" },
  clean: true,
});
