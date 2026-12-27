import { readFileSync } from "node:fs";
import { join } from "node:path";
import { resolveCommand } from "package-manager-detector/commands";
import { configImport } from "./import-path";
import { hasEnvValue } from "./plan-env";
import type { NextApp } from "./read-app";

const installStep = ({ agent, hasOvernote }: NextApp): string[] => {
  const install = resolveCommand(agent, "add", ["overnote"]);
  if (hasOvernote || !install) return [];
  return [`Run ${[install.command, ...install.args].join(" ")}`];
};

const layoutStep = (app: NextApp): string[] => {
  const { root, base, layout } = app;
  if (
    layout &&
    readFileSync(join(root, layout), "utf8").includes("OvernoteToolbar")
  ) {
    return [];
  }

  return [
    `Show the toolbar in ${layout ?? "your root layout"}, just before </body>:

   import { OvernoteToolbar } from "overnote/next";
   import { overnote } from "${configImport(app, layout ?? `${base}app/layout`)}";

   <OvernoteToolbar overnote={overnote} />
`,
  ];
};

const databaseStep = ({ root }: NextApp): string[] =>
  hasEnvValue(root, "DATABASE_URL")
    ? []
    : ["Set DATABASE_URL in .env.local to your Postgres address"];

/** What's left for the user to do, in order. */
export const nextSteps = (app: NextApp): string[] => [
  ...installStep(app),
  ...layoutStep(app),
  ...databaseStep(app),
];
