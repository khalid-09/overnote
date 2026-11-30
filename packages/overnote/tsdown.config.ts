import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: "esm",
  // package.json is "type": "module", so plain .js / .d.ts match its exports map.
  fixedExtension: false,
  dts: true,
  clean: true,
});
