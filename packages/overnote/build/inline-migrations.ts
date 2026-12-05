// Bundles the generated migrations as strings, because an app's server build
// doesn't reliably ship loose .sql files from node_modules.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Rolldown } from "tsdown";

const ID = "virtual:overnote-migrations";
const RESOLVED_ID = `\0${ID}`;
const FOLDER = resolve(import.meta.dirname, "../migrations");

export const inlineMigrations = (): Rolldown.Plugin => ({
  name: "overnote-inline-migrations",
  resolveId: (source) => (source === ID ? RESOLVED_ID : null),
  load(id) {
    if (id !== RESOLVED_ID) return null;
    const migrations: Record<string, string> = {};

    for (const name of readdirSync(FOLDER)) {
      const file = join(FOLDER, name, "migration.sql");
      if (!existsSync(file)) continue;
      this.addWatchFile(file);
      migrations[name] = readFileSync(file, "utf8");
    }

    return `export default ${JSON.stringify(migrations)};`;
  },
});
