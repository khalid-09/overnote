import { spawnSync } from "node:child_process";
import {
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  note,
  outro,
} from "@clack/prompts";
import { Command } from "commander";
import { applyChanges } from "../init/apply-changes";
import { nextSteps } from "../init/next-steps";
import { planChanges, type Change } from "../init/plan-changes";
import { readApp, SetupError, type NextApp } from "../init/read-app";

const describe = ({ action, path, detail }: Change): string =>
  `${action.padEnd(6)}  ${path}${detail ? ` (${detail})` : ""}`;

// Exits with 1 only when git is there and would commit the file.
const wouldBeCommitted = (root: string, path: string): boolean =>
  spawnSync("git", ["check-ignore", "--quiet", path], { cwd: root }).status ===
  1;

/** Shows the changes and makes them if the user agrees. Answers whether they did. */
const makeChanges = async (
  { root }: NextApp,
  changes: Change[],
): Promise<boolean> => {
  note(changes.map(describe).join("\n"), "Changes");
  if (wouldBeCommitted(root, ".env.local")) {
    log.warn(
      "Git doesn't ignore .env.local, which holds your secrets. Add it to .gitignore.",
    );
  }

  if (!process.stdin.isTTY) {
    cancel(
      "Nothing was changed. Run this in a terminal, so it can ask you first.",
    );
    process.exitCode = 1;
    return false;
  }

  const answer = await confirm({ message: "Make these changes?" });
  if (isCancel(answer) || !answer) {
    cancel("Nothing was changed.");
    return false;
  }

  await applyChanges(root, changes);
  log.success("Changes made");
  return true;
};

const setUp = async (root: string): Promise<void> => {
  const app = await readApp(root);
  log.info(`Found Next.js ${app.nextVersion} and React ${app.reactVersion}`);

  const changes = planChanges(app);
  if (changes.length > 0 && !(await makeChanges(app, changes))) return;

  const steps = nextSteps(app);
  if (steps.length > 0) {
    log.step(
      `Still to do:\n\n${steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}`,
    );
    log.info(
      "On your live site, set DATABASE_URL and a new OVERNOTE_SECRET too.",
    );
  }
  outro(
    steps.length > 0
      ? "Then start your app and open it to create the first admin."
      : "Overnote is set up. Start your app and open it to log in.",
  );
};

export const init = new Command("init")
  .description("set up Overnote in the Next.js app in this folder")
  .action(async () => {
    intro("Set up Overnote");

    try {
      await setUp(process.cwd());
    } catch (error) {
      if (!(error instanceof SetupError)) throw error;
      cancel(error.message);
      process.exitCode = 1;
    }
  });
