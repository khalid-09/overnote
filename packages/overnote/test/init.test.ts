import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { parseEnv } from "node:util";
import nextEnv from "@next/env";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { applyChanges } from "../src/cli/init/apply-changes";
import { checkDatabaseUrl } from "../src/cli/init/database-url";
import { installCommand, runInstall } from "../src/cli/init/install";
import { layoutStep } from "../src/cli/init/layout-step";
import { planChanges } from "../src/cli/init/plan-changes";
import { readApp } from "../src/cli/init/read-app";

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "overnote-init-"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true });
});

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

const read = (path: string) => readFileSync(join(root, path), "utf8");

const DATABASE_URL = "postgres://me:secret@localhost/app";

const plan = async (databaseUrl: string | null = null) =>
  planChanges(await readApp(root), databaseUrl).map(
    ({ action, path, detail }) =>
      [action, path, detail].filter(Boolean).join(" "),
  );

const apply = async (databaseUrl: string | null = null) => {
  await applyChanges(root, planChanges(await readApp(root), databaseUrl));
};

const LAYOUT =
  "export default ({ children }) => <html><body>{children}</body></html>;";

const step = async () => layoutStep(await readApp(root));

it("creates what a new app needs", async () => {
  writeApp();
  write({
    "src/app/layout.tsx": "",
    "tsconfig.json":
      '{ "compilerOptions": { "paths": { "@/*": ["./src/*"] } } }',
  });

  expect(await plan(DATABASE_URL)).toEqual([
    "Create src/overnote.config.ts",
    "Create src/app/api/overnote/[[...path]]/route.ts",
    "Create .env.local DATABASE_URL and OVERNOTE_SECRET",
  ]);

  await apply(DATABASE_URL);
  expect(read("src/overnote.config.ts")).toContain(
    "secret: process.env.OVERNOTE_SECRET!",
  );
  expect(read("src/app/api/overnote/[[...path]]/route.ts")).toContain(
    'from "@/overnote.config"',
  );
  expect(read(".env.local")).toMatch(
    /^DATABASE_URL="postgres:\/\/me:secret@localhost\/app"\nOVERNOTE_SECRET=[\w-]{43}\n$/,
  );
});

it("changes nothing the second time", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  await apply();

  expect(await plan()).toEqual([]);
});

it("imports the config by its path when the app has no @/ shortcut", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  await apply();

  expect(read("app/api/overnote/[[...path]]/route.ts")).toContain(
    'from "../../../../overnote.config"',
  );
  expect(await step()).toContain('from "../overnote.config"');
});

it("uses a config kept in another folder", async () => {
  writeApp();
  write({
    "app/layout.tsx": "",
    "configs/overnote.config.ts": "",
    "node_modules/other/overnote.config.ts": "",
  });
  await apply();

  expect(existsSync(join(root, "overnote.config.ts"))).toBe(false);
  expect(read("app/api/overnote/[[...path]]/route.ts")).toContain(
    'from "../../../../configs/overnote.config"',
  );
});

it("uses the root app folder when there are two, like Next.js", async () => {
  writeApp();
  write({ "app/layout.tsx": "", "src/app/layout.tsx": "" });

  expect(await plan()).toContain("Create overnote.config.ts");
});

it("creates JavaScript files in a JavaScript app", async () => {
  writeApp();
  write({ "app/layout.js": "" });
  rmSync(join(root, "tsconfig.json"));
  await apply();

  expect(read("overnote.config.js")).not.toContain("!");
  expect(existsSync(join(root, "app/api/overnote/[[...path]]/route.js"))).toBe(
    true,
  );
});

it("keeps everything already in .env.local", async () => {
  writeApp();
  const current = "# Mine\nDATABASE_URL=postgres://localhost/app?a=b\nKEY=1";
  write({ "app/layout.tsx": "", ".env.local": current });
  await apply();

  expect(read(".env.local")).toMatch(/\nKEY=1\nOVERNOTE_SECRET=[\w-]{43}\n$/);
  expect(read(".env.local").startsWith(current)).toBe(true);
});

it("keeps a database URL from any env file, and fills an empty secret", async () => {
  writeApp();
  write({
    "app/layout.tsx": "",
    ".env": "DATABASE_URL=postgres://localhost/app",
    ".env.local": "OVERNOTE_SECRET=\n",
  });

  expect(await plan()).toContain("Add to .env.local OVERNOTE_SECRET");
  await apply();
  expect(parseEnv(read(".env.local"))["OVERNOTE_SECRET"]).toHaveLength(43);
});

it("never replaces a file that appears after the preview", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  const changes = planChanges(await readApp(root), null);
  write({ "overnote.config.ts": "mine" });

  await expect(applyChanges(root, changes)).rejects.toThrow("EEXIST");
  expect(read("overnote.config.ts")).toBe("mine");
});

it("shows the toolbar in the layout", async () => {
  writeApp();
  write({ "app/layout.tsx": LAYOUT });

  expect(await plan()).toContain("Edit app/layout.tsx show the toolbar");
  await apply();
  expect(read("app/layout.tsx")).toContain('from "../overnote.config"');
  expect(await step()).toBeNull();
  expect(await plan()).toEqual([]);
});

it("changes nothing if the layout is edited after the preview", async () => {
  writeApp();
  write({ "app/layout.tsx": LAYOUT });
  const changes = planChanges(await readApp(root), null);
  write({ "app/layout.tsx": "mine" });

  await expect(applyChanges(root, changes)).rejects.toThrow("Run this again");
  expect(read("app/layout.tsx")).toBe("mine");
  expect(existsSync(join(root, "overnote.config.ts"))).toBe(false);
});

it("installs overnote with the app's package manager, unless it has it", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  expect(installCommand(await readApp(root))).toBe("pnpm add overnote");

  write({
    "package.json": JSON.stringify({
      dependencies: { next: "16.5.3", overnote: "1.0.0" },
    }),
  });
  expect(installCommand(await readApp(root))).toBeNull();
});

it("says why the install failed", async () => {
  await expect(
    runInstall(
      root,
      "node -e \"console.error('no network'); process.exit(1)\"",
    ),
  ).rejects.toThrow(/no files were written[^]*no network/);
});

it.each([
  ["postgres://me:secret@localhost:5432/app?sslmode=require", undefined],
  [" postgresql://localhost/app ", undefined],
  ["", "needs one"],
  ["mysql://localhost/app", "isn't a Postgres URL"],
  ["localhost:5432/app", "isn't a Postgres URL"],
  ["postgres://", "isn't a Postgres URL"],
])("checks the database URL %j", (value, problem) => {
  if (problem) expect(checkDatabaseUrl(value)).toContain(problem);
  else expect(checkDatabaseUrl(value)).toBeUndefined();
});

it("writes a password Next.js reads back unchanged", async () => {
  // Next.js keeps a value that's already set, and the tests have one.
  vi.stubEnv("DATABASE_URL", undefined);
  writeApp();
  write({ "app/layout.tsx": "" });
  await apply("postgres://me:a$HOME'b%23c@localhost/app?x=1");

  const [, parsed] = nextEnv.processEnv(
    [{ path: ".env.local", contents: read(".env.local"), env: {} }],
    root,
    console,
    true,
  );
  const url = new URL(parsed?.["DATABASE_URL"] ?? "");
  expect(decodeURIComponent(url.password)).toBe("a$HOME'b#c");
  expect(url.search).toBe("?x=1");
});

it("names no file when the layout isn't in the usual place", async () => {
  writeApp();
  write({ "app/(site)/layout.tsx": "" });

  expect(await step()).toContain("Show the toolbar in your root layout");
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
  writeApp({ next: "14.2.35" });
  write({ "app/layout.tsx": "" });

  await expect(readApp(root)).rejects.toThrow("needs next 15 or newer");
});

it("stops when React is too old", async () => {
  writeApp({ react: "17.0.2" });
  write({ "app/layout.tsx": "" });

  await expect(readApp(root)).rejects.toThrow("needs react 18 or newer");
});

it("finds packages installed in a folder above the app", async () => {
  writeApp();
  write({
    "apps/web/package.json": JSON.stringify({ dependencies: { next: "16" } }),
    "apps/web/app/layout.tsx": "",
  });

  const app = await readApp(join(root, "apps/web"));
  expect(app.nextVersion).toBe("16.5.3");
});

it("accepts the oldest Next.js and React it supports", async () => {
  writeApp({ next: "15.0.0", react: "18.2.0" });
  write({ "app/layout.tsx": "" });

  const app = await readApp(root);
  expect([app.nextVersion, app.reactVersion]).toEqual(["15.0.0", "18.2.0"]);
});

it("says what to do about Yarn Plug'n'Play", async () => {
  writeApp();
  write({ "app/layout.tsx": "", ".pnp.cjs": "" });
  rmSync(join(root, "node_modules"), { recursive: true });

  await expect(readApp(root)).rejects.toThrow("nodeLinker: node-modules");
});

it("stops when the app's packages aren't installed", async () => {
  writeApp();
  write({ "app/layout.tsx": "" });
  rmSync(join(root, "node_modules"), { recursive: true });

  await expect(readApp(root)).rejects.toThrow("Couldn't find next");
});
