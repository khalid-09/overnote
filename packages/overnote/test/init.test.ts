import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { planChanges } from "../src/cli/init/plan-changes";
import { readApp } from "../src/cli/init/read-app";

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "overnote-init-"));
});

afterEach(() => rmSync(root, { recursive: true }));

const write = (files: Record<string, string>) => {
  for (const [path, content] of Object.entries(files)) {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
};

const writeApp = ({ next = "16.5.3", react = "19.3.1" } = {}) =>
  write({
    "package.json": JSON.stringify({ dependencies: { next: "latest", react } }),
    "pnpm-lock.yaml": "",
    "tsconfig.json": "{}",
    "node_modules/next/package.json": JSON.stringify({ version: next }),
    "node_modules/react/package.json": JSON.stringify({ version: react }),
  });

const plan = async () =>
  planChanges(await readApp(root)).map(({ action, target, detail }) =>
    [action, target, detail].filter(Boolean).join(" "),
  );

it("lists everything a new app needs", async () => {
  writeApp();
  write({ "src/app/layout.tsx": "" });

  expect(await plan()).toEqual([
    "Run pnpm add overnote",
    "Create src/overnote.config.ts",
    "Create src/app/api/overnote/[[...path]]/route.ts",
    "Edit src/app/layout.tsx show the toolbar",
    "Create .env.local add DATABASE_URL and OVERNOTE_SECRET",
  ]);
});

it("uses the root app folder when there are two, like Next.js", async () => {
  writeApp();
  write({ "app/layout.tsx": "", "src/app/layout.tsx": "" });

  expect(await plan()).toContain("Edit app/layout.tsx show the toolbar");
});

it("leaves the layout to you when it isn't in the usual place", async () => {
  writeApp();
  write({ "app/(site)/layout.tsx": "" });

  expect(await plan()).toContain(
    "Edit your root layout by hand, because there's no app/layout file",
  );
});

it("creates JavaScript files in a JavaScript app", async () => {
  writeApp();
  write({ "app/layout.js": "" });
  rmSync(join(root, "tsconfig.json"));

  expect(await plan()).toContain("Create overnote.config.js");
});

it("keeps a database URL from any env file, unless it's empty", async () => {
  writeApp();
  write({
    "app/layout.tsx": "",
    ".env": "DATABASE_URL=postgres://localhost/app?sslmode=require",
    ".env.local": "OVERNOTE_SECRET=",
  });

  expect(await plan()).toContain("Edit .env.local add OVERNOTE_SECRET");
});

it("has nothing to do once Overnote is set up", async () => {
  writeApp();
  write({
    "package.json": JSON.stringify({
      dependencies: { next: "16.5.3", overnote: "1.0.0" },
    }),
    "overnote.config.ts": "",
    "app/api/overnote/[[...path]]/route.ts": "",
    "app/layout.tsx": "<OvernoteToolbar overnote={overnote} />",
    ".env.local": "DATABASE_URL=postgres://localhost/app\nOVERNOTE_SECRET=x",
  });

  expect(await plan()).toEqual([]);
});

it("stops outside a Next.js app", async () => {
  await expect(readApp(root)).rejects.toThrow("There's no Next.js app here");
});

it("stops when there's no app folder", async () => {
  writeApp();
  write({ "pages/index.tsx": "" });

  await expect(readApp(root)).rejects.toThrow("this app has no app folder");
});

it("stops when Next.js is too old", async () => {
  writeApp({ next: "15.4.0" });
  write({ "app/layout.tsx": "" });

  await expect(readApp(root)).rejects.toThrow("needs next 16 or newer");
});

it("stops when React is too old", async () => {
  writeApp({ react: "18.3.1" });
  write({ "app/layout.tsx": "" });

  await expect(readApp(root)).rejects.toThrow("needs react 19 or newer");
});

it("stops when the app's packages aren't installed", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  rmSync(join(root, "node_modules"), { recursive: true });

  await expect(readApp(root)).rejects.toThrow("Couldn't find next");
});
