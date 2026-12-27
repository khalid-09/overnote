import { exec } from "node:child_process";
import { promisify } from "node:util";
import { spinner } from "@clack/prompts";
import { resolveCommand } from "package-manager-detector/commands";
import { SetupError, type NextApp } from "./read-app";

/** The command that installs Overnote, or `null` when the app has it. */
export const installCommand = ({
  agent,
  hasOvernote,
}: NextApp): string | null => {
  const install = resolveCommand(agent, "add", ["overnote"]);
  if (hasOvernote || !install) return null;
  return [install.command, ...install.args].join(" ");
};

// npm explains on stderr, pnpm and Yarn on stdout.
const reason = (error: unknown): string => {
  if (!(error instanceof Error)) return String(error);
  const output = [
    "stderr" in error ? error.stderr : "",
    "stdout" in error ? error.stdout : "",
  ];
  return output.map(String).join("\n").trim() || error.message;
};

export const runInstall = async (
  root: string,
  command: string,
): Promise<void> => {
  const progress = spinner();
  progress.start(`Running ${command}`);

  try {
    // Through a shell, because npm and pnpm are .cmd files on Windows.
    await promisify(exec)(command, { cwd: root });
  } catch (error) {
    progress.error(`${command} failed`);
    throw new SetupError(
      `Overnote couldn't be installed, so no files were written.\n\n${reason(error)}`,
      { cause: error },
    );
  }
  progress.stop("Installed overnote");
};
