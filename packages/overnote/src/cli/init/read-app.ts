import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Agent } from "package-manager-detector";
import { detect, getUserAgent } from "package-manager-detector/detect";

const MINIMUM_NEXT = 15;
const MINIMUM_REACT = 18;

export type NextApp = {
  root: string;
  /** Where `app` lives: "" or "src/". */
  base: "" | "src/";
  typescript: boolean;
  agent: Agent;
  nextVersion: string;
  reactVersion: string;
  hasOvernote: boolean;
  /** Path of the Overnote config, which may not exist yet. */
  config: string;
  /** Path of the root layout, or `null` when it isn't in the usual place. */
  layout: string | null;
};

/** Setting up can't go on. The message says what to do about it. */
export class SetupError extends Error {
  override name = "SetupError";
}

const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8"));

const readDependencies = (root: string): Record<string, string> => {
  const file = join(root, "package.json");
  if (!existsSync(file)) return {};

  const { dependencies, devDependencies } = readJson(file);
  return { ...devDependencies, ...dependencies };
};

/** Looks for a file in a folder, then in each folder above it. */
const findUp = (folder: string, path: string): string | undefined => {
  const file = join(folder, path);
  if (existsSync(file)) return file;

  const parent = dirname(folder);
  return parent === folder ? undefined : findUp(parent, path);
};

// Unlike require.resolve, this ignores NODE_PATH, which pnpm sets and which can
// lead to another copy of the package. Node's findPackageJSON needs 22.14.
const findInstalled = (root: string, name: string): string | undefined =>
  findUp(root, join("node_modules", name, "package.json"));

// The installed version, because package.json may only say "latest" or "catalog:".
const requireVersion = (
  root: string,
  name: string,
  minimum: number,
): string => {
  const file = findInstalled(root, name);
  if (!file && findUp(root, ".pnp.cjs")) {
    throw new SetupError(
      "This app uses Yarn Plug'n'Play, which Overnote doesn't support. Add \"nodeLinker: node-modules\" to .yarnrc.yml, run yarn install, then try again.",
    );
  }
  if (!file) {
    throw new SetupError(
      `Couldn't find ${name} in node_modules. Install your app's packages, then try again.`,
    );
  }

  const { version } = readJson(file);
  if (Number.parseInt(version, 10) < minimum) {
    throw new SetupError(
      `Overnote needs ${name} ${minimum} or newer, and this app has ${version}.`,
    );
  }
  return version;
};

// Next.js looks in this order too, and ignores src/app when both exist.
const findBase = (root: string): NextApp["base"] => {
  if (existsSync(join(root, "app"))) return "";
  if (existsSync(join(root, "src/app"))) return "src/";
  throw new SetupError(
    "Overnote needs the App Router, and this app has no app folder.",
  );
};

const findConfig = (root: string, fallback: string): string => {
  if (existsSync(join(root, fallback))) return fallback;

  const [found] = globSync("**/overnote.config.{ts,js}", {
    cwd: root,
    exclude: (name) => name === "node_modules" || name.startsWith("."),
  });
  return found?.replaceAll("\\", "/") ?? fallback;
};

const findLayout = (root: string, base: NextApp["base"]): string | null =>
  ["tsx", "jsx", "js"]
    .map((extension) => `${base}app/layout.${extension}`)
    .find((file) => existsSync(join(root, file))) ?? null;

/** Reads the Next.js app in a folder, or throws `SetupError`. */
export const readApp = async (root: string): Promise<NextApp> => {
  const dependencies = readDependencies(root);
  if (!dependencies["next"]) {
    throw new SetupError(
      "There's no Next.js app here. Run this in the folder with your app's package.json.",
    );
  }

  const detected = await detect({ cwd: root });
  const base = findBase(root);
  const typescript = existsSync(join(root, "tsconfig.json"));

  return {
    root,
    base,
    typescript,
    agent: detected?.agent ?? getUserAgent() ?? "npm",
    nextVersion: requireVersion(root, "next", MINIMUM_NEXT),
    reactVersion: requireVersion(root, "react", MINIMUM_REACT),
    hasOvernote: "overnote" in dependencies,
    config: findConfig(
      root,
      `${base}overnote.config.${typescript ? "ts" : "js"}`,
    ),
    layout: findLayout(root, base),
  };
};
