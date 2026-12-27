import { readFileSync } from "node:fs";
import { join } from "node:path";
import { configImport } from "./import-path";
import type { NextApp } from "./read-app";

/** How to show the toolbar by hand, or `null` when the layout already does. */
export const layoutStep = (app: NextApp): string | null => {
  const { root, base, layout } = app;
  if (
    layout &&
    readFileSync(join(root, layout), "utf8").includes("OvernoteToolbar")
  ) {
    return null;
  }

  return `One thing is left for you. Show the toolbar in ${layout ?? "your root layout"},
just before </body>. It has to be a layout without "use client".

import { OvernoteToolbar } from "overnote/next";
import { overnote } from "${configImport(app, layout ?? `${base}app/layout`)}";

<OvernoteToolbar overnote={overnote} />`;
};
