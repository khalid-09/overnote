import nextEnv from "@next/env";
import { defineConfig } from "drizzle-kit";

// db:migrate and db:studio run against the demo app's database.
nextEnv.loadEnvConfig("../../apps/demo", true);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./migrations",
  dbCredentials: { url: process.env["DATABASE_URL"] ?? "" },
  // The same log the server writes on its first request.
  migrations: { schema: "drizzle", table: "__overnote_migrations" },
});
