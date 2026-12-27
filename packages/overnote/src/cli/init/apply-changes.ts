import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Change } from "./plan-changes";
import { SetupError } from "./read-app";

const checkUnchanged = async (root: string, change: Change): Promise<void> => {
  if (change.action !== "Edit") return;

  const current = await readFile(join(root, change.path), "utf8");
  if (current !== change.before) {
    throw new SetupError(
      `Nothing was changed, because ${change.path} was edited in the meantime. Run this again.`,
    );
  }
};

const applyChange = async (
  root: string,
  { action, path, content }: Change,
): Promise<void> => {
  const file = join(root, path);
  if (action === "Add to") return appendFile(file, content);
  if (action === "Edit") return writeFile(file, content);

  await mkdir(dirname(file), { recursive: true });
  // "wx" fails rather than replace a file that appeared since the preview.
  await writeFile(file, content, { flag: "wx" });
};

export const applyChanges = async (
  root: string,
  changes: Change[],
): Promise<void> => {
  await Promise.all(changes.map((change) => checkUnchanged(root, change)));
  await Promise.all(changes.map((change) => applyChange(root, change)));
};
