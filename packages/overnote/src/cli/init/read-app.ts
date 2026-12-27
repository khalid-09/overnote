import { existsSync, readFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { join } from "node:path";
import type { Agent } from "package-manager-detector";
import { detect, getUserAgent } from "package-manager-detector/detect";

const MINIMUM_NEXT = 16;
const MINIMUM_REACT = 19;

export type NextApp = {
  root: string;
  /** Where `app` lives: "" or "src/". */
  base: "" | "src/";
  typescript: boolean;
  agent: Agent;
  nextVersion: string;
  reactVersion: string;
  hasOvernote: boolean;
};

/** Overnote can't be set up here. The message says what to do about it. */
export class UnsupportedApp extends Error {
  override name = "UnsupportedApp";
}

const readJson = (file: string) => JSON.parse(readFileSync(file, "utf8"));

const readDependencies = (root: string): Record<string, string> => {
  const file = join(root, "package.json");
  if (!existsSync(file)) return {};

  const { dependencies, devDependencies } = readJson(file);
  return { ...devDependencies, ...dependencies };
};

// Unlike require.resolve, this ignores NODE_PATH, which pnpm sets and which can
// lead to another copy of the package.
const findInstalled = (root: string, name: string) => {
  try {
    return findPackageJSON(name, join(root, "package.json"));
  } catch {
    return undefined;
  }
};

// The installed version, because package.json may only say "latest" or "catalog:".
const requireVersion = (
  root: string,
  name: string,
  minimum: number,
): string => {
  const file = findInstalled(root, name);
  if (!file) {
    throw new UnsupportedApp(
      `Couldn't find ${name} in node_modules. Install your app's packages, then try again.`,
    );
  }

  const { version } = readJson(file);
  if (Number.parseInt(version, 10) < minimum) {
    throw new UnsupportedApp(
      `Overnote needs ${name} ${minimum} or newer, and this app has ${version}.`,
    );
  }
  return version;
};

// Next.js looks in this order too, and ignores src/app when both exist.
const findBase = (root: string): NextApp["base"] => {
  if (existsSync(join(root, "app"))) return "";
  if (existsSync(join(root, "src/app"))) return "src/";
  throw new UnsupportedApp(
    "Overnote needs the App Router, and this app has no app folder.",
  );
};

/** Reads the Next.js app in a folder, or throws `UnsupportedApp`. */
export const readApp = async (root: string): Promise<NextApp> => {
  const dependencies = readDependencies(root);
  if (!dependencies["next"]) {
    throw new UnsupportedApp(
      "There's no Next.js app here. Run this in the folder with your app's package.json.",
    );
  }

  const detected = await detect({ cwd: root });

  return {
    root,
    base: findBase(root),
    typescript: existsSync(join(root, "tsconfig.json")),
    agent: detected?.agent ?? getUserAgent() ?? "npm",
    nextVersion: requireVersion(root, "next", MINIMUM_NEXT),
    reactVersion: requireVersion(root, "react", MINIMUM_REACT),
    hasOvernote: "overnote" in dependencies,
  };
};
