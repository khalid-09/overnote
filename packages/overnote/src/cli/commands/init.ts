import { cancel, intro, log, note, outro } from "@clack/prompts";
import { Command } from "commander";
import { planChanges, type Change } from "../init/plan-changes";
import { readApp, UnsupportedApp } from "../init/read-app";

const describe = ({ action, target, detail }: Change): string =>
  `${action.padEnd(6)}  ${target}${detail ? ` (${detail})` : ""}`;

const preview = async (root: string): Promise<void> => {
  const app = await readApp(root);
  log.info(`Found Next.js ${app.nextVersion} and React ${app.reactVersion}`);

  const changes = planChanges(app);
  if (changes.length === 0) {
    outro("Overnote is already set up here.");
    return;
  }

  note(changes.map(describe).join("\n"), "Changes");
  outro("This is only a preview. Nothing was changed.");
};

export const init = new Command("init")
  .description(
    "show what setting up Overnote would change in the Next.js app in this folder",
  )
  .action(async () => {
    intro("Set up Overnote");

    try {
      await preview(process.cwd());
    } catch (error) {
      if (!(error instanceof UnsupportedApp)) throw error;
      cancel(error.message);
      process.exitCode = 1;
    }
  });
