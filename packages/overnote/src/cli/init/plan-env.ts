import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";
import type { Change } from "./plan-changes";

// Every file `next dev` reads. A value in any of them is already set.
const ENV_FILES = [
  ".env.development.local",
  ".env.local",
  ".env.development",
  ".env",
];

const readEnv = (root: string, file: string) =>
  existsSync(join(root, file)) ? readFileSync(join(root, file), "utf8") : "";

export const hasEnvValue = (root: string, name: string): boolean =>
  ENV_FILES.some((file) => parseEnv(readEnv(root, file))[name]);

// Next.js replaces $NAME inside values, and # starts a comment without quotes.
const formatUrl = (url: string): string =>
  `"${new URL(url).href.replaceAll("$", "%24")}"`;

/** Adds the variables Overnote reads to the end of .env.local. */
export const planEnv = (root: string, databaseUrl: string | null): Change[] => {
  const lines: Record<string, string> = {};
  if (databaseUrl) lines["DATABASE_URL"] = formatUrl(databaseUrl);
  if (!hasEnvValue(root, "OVERNOTE_SECRET")) {
    lines["OVERNOTE_SECRET"] = randomBytes(32).toString("base64url");
  }

  const names = Object.keys(lines);
  if (names.length === 0) return [];

  const current = readEnv(root, ".env.local");
  const added = names.map((name) => `${name}=${lines[name]}\n`).join("");
  const gap = current === "" || current.endsWith("\n") ? "" : "\n";
  return [
    {
      action: existsSync(join(root, ".env.local")) ? "Add to" : "Create",
      path: ".env.local",
      detail: names.join(" and "),
      content: `${gap}${added}`,
    },
  ];
};
