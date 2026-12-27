import { existsSync } from "node:fs";
import { Command } from "commander";

export const resetLink = new Command("reset-link")
  .description("print a link that lets someone on the team set a new password")
  .argument("<email>", "the email they log in with")
  .addHelpText(
    "after",
    "\nUses DATABASE_URL from the environment, .env.local or .env.",
  )
  .action(async (email: string) => {
    // The first file wins, and variables that are already set win over both.
    for (const file of [".env.local", ".env"]) {
      if (existsSync(file)) process.loadEnvFile(file);
    }

    // Imported here because it loads the server, which other commands don't need.
    const { printResetLink } = await import("../print-reset-link");
    const isPrinted = await printResetLink(
      email,
      process.env["DATABASE_URL"] ?? "",
    );
    if (!isPrinted) process.exitCode = 1;
  });
