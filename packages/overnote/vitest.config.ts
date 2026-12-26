import { existsSync } from "node:fs";
import solid from "unplugin-solid/vite";
import { defineConfig } from "vitest/config";
import { inlineMigrations } from "#build/inline-migrations";

// The tests use the demo app's database. Next's own loader skips .env.local
// when NODE_ENV is "test", and loadEnvFile keeps variables that are already set.
const demoEnv = "../../apps/demo/.env.local";
if (existsSync(demoEnv)) process.loadEnvFile(demoEnv);

export default defineConfig({
  plugins: [inlineMigrations()],
  test: {
    // The first request waits on a remote database.
    testTimeout: 30_000,
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["test/**/*.test.ts"],
        },
      },
      // Components need Solid compiled and resolved for the browser.
      {
        extends: true,
        plugins: [
          solid({ dev: false, refresh: { disabled: true }, ssr: false }),
        ],
        resolve: { conditions: ["browser"] },
        test: {
          name: "widget",
          environment: "happy-dom",
          include: ["test/**/*.test.tsx"],
          server: { deps: { inline: [/solid-js/, /@solidjs/, /@ui-sdk/] } },
        },
      },
    ],
  },
});
