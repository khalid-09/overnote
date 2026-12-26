#!/usr/bin/env node
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { resetLink } from "./reset-link";

const USAGE = `Usage: overnote reset-link <email>

Prints a link that lets someone on the team choose a new password. It uses
DATABASE_URL from the environment, .env.local or .env.`;

const readArgs = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: { help: { type: "boolean", short: "h" } },
    });
  } catch {
    return null;
  }
};

const run = async (): Promise<boolean> => {
  const args = readArgs();

  if (args?.values.help) {
    console.log(USAGE);
    return true;
  }

  const [command, email, ...rest] = args?.positionals ?? [];

  if (command !== "reset-link" || !email || rest.length > 0) {
    console.error(USAGE);
    return false;
  }

  // The first file wins, and variables that are already set win over both.
  for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) process.loadEnvFile(file);
  }

  return resetLink(email, process.env["DATABASE_URL"] ?? "");
};

process.exitCode = (await run()) ? 0 : 1;
