import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";
import { inlineMigrations } from "#build/inline-migrations";

// The tests use the demo app's database. Next's own loader skips .env.local
// when NODE_ENV is "test", and loadEnvFile keeps variables that are already set.
const demoEnv = "../../apps/demo/.env.local";
if (existsSync(demoEnv)) process.loadEnvFile(demoEnv);

export default defineConfig({
  plugins: [inlineMigrations()],
  test: {
    include: ["test/**/*.test.ts"],
    // The first request waits on a remote database.
    testTimeout: 30_000,
  },
});
