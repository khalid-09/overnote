import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { addToolbar } from "./add-toolbar";
import { configImport } from "./import-path";
import { planEnv } from "./plan-env";
import type { NextApp } from "./read-app";

export type Change = {
  /** Path from the app's root. */
  path: string;
  /** The whole file, or only the new end of it for "Add to". */
  content: string;
  detail?: string;
} & (
  | { action: "Create" | "Add to" }
  /** `before` is what the file held when the change was worked out. */
  | { action: "Edit"; before: string }
);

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

const planLayout = (app: NextApp): Change[] => {
  const { root, layout } = app;
  if (!layout) return [];

  const before = readFileSync(join(root, layout), "utf8");
  const content = addToolbar(before, configImport(app, layout));
  if (!content) return [];

  return [
    {
      action: "Edit",
      path: layout,
      detail: "show the toolbar",
      before,
      content,
    },
  ];
};

/**
 * Lists what the app still needs, so running it again only adds what's missing.
 * `databaseUrl` is `null` when the app has one.
 */
export const planChanges = (
  app: NextApp,
  databaseUrl: string | null,
): Change[] => [
  ...planConfig(app),
  ...planRoute(app),
  ...planLayout(app),
  ...planEnv(app.root, databaseUrl),
];
