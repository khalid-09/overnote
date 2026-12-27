import { existsSync } from "node:fs";
import { join } from "node:path";
import { configImport } from "./import-path";
import { planEnv } from "./plan-env";
import type { NextApp } from "./read-app";

export type Change = {
  /** "Add to" puts the content at the end of a file that exists. */
  action: "Create" | "Add to";
  /** Path from the app's root. */
  path: string;
  content: string;
  detail?: string;
};

const planConfig = ({ root, config, typescript }: NextApp): Change[] => {
  if (existsSync(join(root, config))) return [];

  const assert = typescript ? "!" : "";
  return [
    {
      action: "Create",
      path: config,
      content: `import { createOvernote, postgresAdapter } from "overnote";

export const overnote = createOvernote({
  db: postgresAdapter({ url: process.env.DATABASE_URL${assert} }),
  // Signs login cookies and client links, so changing it ends them all.
  secret: process.env.OVERNOTE_SECRET${assert},
});
`,
    },
  ];
};

const planRoute = (app: NextApp): Change[] => {
  const route = `${app.base}app/api/overnote/[[...path]]/route`;
  const exists = ["ts", "js"].some((extension) =>
    existsSync(join(app.root, `${route}.${extension}`)),
  );
  if (exists) return [];

  return [
    {
      action: "Create",
      path: `${route}.${app.typescript ? "ts" : "js"}`,
      content: `import { toNextJsHandler } from "overnote/next";
import { overnote } from "${configImport(app, route)}";

export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
`,
    },
  ];
};

/** Lists what the app still needs, so running it again only adds what's missing. */
export const planChanges = (app: NextApp): Change[] => [
  ...planConfig(app),
  ...planRoute(app),
  ...planEnv(app.root),
];
