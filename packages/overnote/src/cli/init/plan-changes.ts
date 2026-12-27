import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";
import { resolveCommand } from "package-manager-detector/commands";
import type { NextApp } from "./read-app";

export type Change = {
  action: "Run" | "Create" | "Edit";
  /** A command, or a path from the app's root. */
  target: string;
  detail?: string;
};

// Every file `next dev` reads. A value in any of them is already set.
const ENV_FILES = [
  ".env.development.local",
  ".env.local",
  ".env.development",
  ".env",
];

const findFile = (root: string, path: string, extensions: string[]) =>
  extensions
    .map((extension) => `${path}.${extension}`)
    .find((file) => existsSync(join(root, file)));

const planInstall = ({ agent, hasOvernote }: NextApp): Change[] => {
  const install = resolveCommand(agent, "add", ["overnote"]);
  if (hasOvernote || !install) return [];
  return [
    { action: "Run", target: [install.command, ...install.args].join(" ") },
  ];
};

const planFiles = ({ root, base, typescript }: NextApp): Change[] =>
  [`${base}overnote.config`, `${base}app/api/overnote/[[...path]]/route`]
    .filter((path) => !findFile(root, path, ["ts", "js"]))
    .map((path) => ({
      action: "Create",
      target: `${path}.${typescript ? "ts" : "js"}`,
    }));

const planLayout = ({ root, base }: NextApp): Change[] => {
  const layout = findFile(root, `${base}app/layout`, ["tsx", "jsx", "js"]);
  // Apps with several root layouts keep them in deeper folders.
  if (!layout) {
    return [
      {
        action: "Edit",
        target: "your root layout",
        detail: `by hand, because there's no ${base}app/layout file`,
      },
    ];
  }

  const source = readFileSync(join(root, layout), "utf8");
  if (source.includes("OvernoteToolbar")) return [];
  return [{ action: "Edit", target: layout, detail: "show the toolbar" }];
};

const planEnv = ({ root }: NextApp): Change[] => {
  const files = ENV_FILES.map((file) => join(root, file)).filter((file) =>
    existsSync(file),
  );
  const values = files.map((file) => parseEnv(readFileSync(file, "utf8")));
  const missing = ["DATABASE_URL", "OVERNOTE_SECRET"].filter(
    (name) => !values.some((value) => value[name]),
  );
  if (missing.length === 0) return [];

  return [
    {
      action: existsSync(join(root, ".env.local")) ? "Edit" : "Create",
      target: ".env.local",
      detail: `add ${missing.join(" and ")}`,
    },
  ];
};

/** Lists what the app still needs, so running it again only adds what's missing. */
export const planChanges = (app: NextApp): Change[] => [
  ...planInstall(app),
  ...planFiles(app),
  ...planLayout(app),
  ...planEnv(app),
];
