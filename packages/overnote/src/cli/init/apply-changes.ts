import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Change } from "./plan-changes";

const applyChange = async (
  root: string,
  { action, path, content }: Change,
): Promise<void> => {
  const file = join(root, path);
  if (action === "Add to") return appendFile(file, content);

  await mkdir(dirname(file), { recursive: true });
  // "wx" fails rather than replace a file that appeared since the preview.
  await writeFile(file, content, { flag: "wx" });
};

export const applyChanges = async (
  root: string,
  changes: Change[],
): Promise<void> => {
  await Promise.all(changes.map((change) => applyChange(root, change)));
};
