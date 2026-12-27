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
import { askDatabaseUrl } from "../init/database-url";
import { installCommand, runInstall } from "../init/install";
import { layoutStep } from "../init/layout-step";
import { planChanges, type Change } from "../init/plan-changes";
import { hasEnvValue } from "../init/plan-env";
import { readApp, SetupError } from "../init/read-app";

type InitOptions = {
  yes?: true;
};

const describe = ({ action, path, detail }: Change): string =>
  `${action.padEnd(6)}  ${path}${detail ? ` (${detail})` : ""}`;

// Exits with 1 only when git is there and would commit the file.
const wouldBeCommitted = (root: string, path: string): boolean =>
  spawnSync("git", ["check-ignore", "--quiet", path], { cwd: root }).status ===
  1;

const confirmChanges = async (): Promise<boolean> => {
  const answer = await confirm({ message: "Make these changes?" });
  return !isCancel(answer) && answer;
};

/** Answers `false` when the user backs out, before anything has changed. */
const setUp = async (root: string, { yes }: InitOptions): Promise<boolean> => {
  const app = await readApp(root);
  log.info(`Found Next.js ${app.nextVersion} and React ${app.reactVersion}`);

  if (!yes && !process.stdin.isTTY) {
    throw new SetupError(
      "This asks questions, so run it in a terminal, or add --yes to skip them.",
    );
  }

  const needsDatabase = !hasEnvValue(root, "DATABASE_URL");
  if (yes && needsDatabase) {
    throw new SetupError(
      "Set DATABASE_URL in .env.local first, then run this again.",
    );
  }
  const databaseUrl = needsDatabase ? await askDatabaseUrl() : null;
  if (needsDatabase && !databaseUrl) return false;

  const install = installCommand(app);
  const changes = planChanges(app, databaseUrl);

  if (install || changes.length > 0) {
    note(
      [
        ...(install ? [`Run     ${install}`] : []),
        ...changes.map(describe),
      ].join("\n"),
      "Changes",
    );
    if (wouldBeCommitted(root, ".env.local")) {
      log.warn(
        "Git doesn't ignore .env.local, which holds your secrets. Add it to .gitignore.",
      );
    }
    if (!yes && !(await confirmChanges())) return false;

    if (install) await runInstall(root, install);
    await applyChanges(root, changes);
    log.success("Changes made");
    log.info(
      `Overnote is on in development and on Vercel previews, and off everywhere else.
To use it on your live site, add enabled: true in ${app.config},
and set DATABASE_URL and a new OVERNOTE_SECRET there.`,
    );
  }

  const step = layoutStep(app);
  if (step) log.step(step);
  outro(
    "Overnote is set up. Start your app and open it to create the first admin or log in.",
  );
  return true;
};

export const init = new Command("init")
  .description("set up Overnote in the Next.js app in this folder")
  .option("-y, --yes", "make the changes without asking")
  .action(async (options: InitOptions) => {
    intro("Set up Overnote");

    try {
      const isDone = await setUp(process.cwd(), options);
      if (!isDone) cancel("Nothing was changed.");
    } catch (error) {
      if (!(error instanceof SetupError)) throw error;
      cancel(error.message);
      process.exitCode = 1;
    }
  });
