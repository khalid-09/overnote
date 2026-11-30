// Compiles `*.css?inline` imports with Tailwind and turns them into a
// string module, so the widget can load its styles into its shadow root.
//
// It also works around Tailwind v4's main shadow DOM problem: browsers ignore
// `@property` rules inside shadow roots, which leaves Tailwind's internal
// `--tw-*` variables without their initial values and silently breaks
// shadows, rings and transforms. Each `@property` rule is replaced with a
// plain default declared on :host and every element in the shadow tree.

import tailwindcss from "@tailwindcss/postcss";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import postcss, {
  atRule,
  decl,
  rule,
  type Plugin as PostcssPlugin,
} from "postcss";
import type { Rolldown } from "tsdown";

const SUFFIX = "?inline";

const propertyFallbacks: PostcssPlugin = {
  postcssPlugin: "overnote-property-fallbacks",
  OnceExit(root) {
    const defaults: Array<[string, string]> = [];

    root.walkAtRules("property", (property) => {
      let initial = "initial";
      property.walkDecls("initial-value", (declaration) => {
        initial = declaration.value;
      });
      defaults.push([property.params.trim(), initial]);
      property.remove();
    });

    if (defaults.length === 0) return;

    const fallback = rule({
      selector: ":host, *, ::before, ::after, ::backdrop",
    });
    for (const [prop, value] of defaults) {
      fallback.append(decl({ prop, value }));
    }
    // Must sit in the lowest cascade layer. Unlayered CSS beats every layer,
    // so a plain rule here would override the utilities that set these
    // variables (translate, shadow, scale...).
    const layer = atRule({ name: "layer", params: "properties" });
    layer.append(fallback);
    root.prepend(layer);
  },
};

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

export function inlineTailwind(): Rolldown.Plugin {
  return {
    name: "overnote-inline-tailwind",
    // Resolve the path without the suffix through the bundler, so aliases
    // like `@/widget/styles.css?inline` work, then put the suffix back.
    async resolveId(source, importer) {
      if (!source.endsWith(SUFFIX)) return null;
      const resolved = await this.resolve(
        source.slice(0, -SUFFIX.length),
        importer,
        {
          skipSelf: true,
        },
      );
      return resolved && `${resolved.id}${SUFFIX}`;
    },
    async load(id) {
      if (!id.endsWith(SUFFIX)) return null;
      const file = id.slice(0, -SUFFIX.length);

      // Tailwind generates classes from the files next to the stylesheet,
      // so rebuild whenever any of them changes in watch mode.
      for (const watched of sourceFiles(dirname(file))) {
        this.addWatchFile(watched);
      }

      const result = await postcss([
        tailwindcss({ optimize: { minify: true } }),
        propertyFallbacks,
      ]).process(readFileSync(file, "utf8"), { from: file });

      return `export default ${JSON.stringify(result.css)};`;
    },
  };
}
