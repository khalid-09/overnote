// Compiles `*.css?inline` imports with Tailwind into a string module.
//
// Browsers ignore `@property` inside shadow roots, which leaves Tailwind's
// `--tw-*` variables unset and breaks shadows, rings and transforms, so each
// `@property` becomes a plain default on every element.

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
      // Minifying drops the unit from `0px`, and `calc(3px + 0)` is invalid.
      const length = property.some(
        (node) =>
          node.type === "decl" &&
          node.prop === "syntax" &&
          node.value.includes("<length>"),
      );
      if (length && initial === "0") initial = "0px";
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
    // The lowest layer, so utilities that set these variables still win.
    const layer = atRule({ name: "layer", params: "properties" });
    layer.append(fallback);
    root.prepend(layer);
  },
};

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(tsx?|css)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

export const inlineTailwind = (): Rolldown.Plugin => {
  return {
    name: "overnote-inline-tailwind",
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

      // Tailwind scans the files next to the stylesheet for classes.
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
};
