import { join, posix, relative } from "node:path";
import { createPathsMatcher, getTsconfig } from "get-tsconfig";
import type { NextApp } from "./read-app";

/** How a file in the app imports the config: with `@/` if that reaches it. */
export const configImport = (
  { root, typescript, config }: NextApp,
  from: string,
): string => {
  const target = config.replace(/\.[jt]s$/, "");
  const tsconfig = getTsconfig(
    root,
    typescript ? "tsconfig.json" : "jsconfig.json",
  );
  const resolve = tsconfig && createPathsMatcher(tsconfig);

  // `@/` usually points at src when there is one, and at the root otherwise.
  const alias = [target.replace(/^src\//, ""), target]
    .map((path) => `@/${path}`)
    .find((path) =>
      resolve?.(path).some((file) => !relative(file, join(root, target))),
    );
  if (alias) return alias;

  const path = posix.relative(posix.dirname(from), target);
  return path.startsWith(".") ? path : `./${path}`;
};
