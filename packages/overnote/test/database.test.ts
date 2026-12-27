import { ManagedRuntime } from "effect";
import { afterAll, beforeAll, expect, it } from "vitest";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Database } from "../src/server/db/database";
import { createTemporaryDatabase } from "./temporary-database";

let database: Awaited<ReturnType<typeof createTemporaryDatabase>>;

beforeAll(async () => {
  database = await createTemporaryDatabase();
});

afterAll(() => database.drop());

it("sets up an empty database once when several servers start together", async () => {
  const servers = Array.from({ length: 6 }, () =>
    ManagedRuntime.make(Database.layer(postgresAdapter({ url: database.url }))),
  );
  const starts = await Promise.allSettled(
    servers.map((server) =>
      server.runPromise(Database.use(({ client }) => client)),
    ),
  );
  await Promise.all(servers.map((server) => server.dispose()));

  expect(starts.filter(({ status }) => status === "rejected")).toEqual([]);
  const [applied] = await database.query(
    "select count(*)::int as total, count(distinct name)::int as names from drizzle.__overnote_migrations",
  );
  expect(applied.total).toBeGreaterThan(0);
  expect(applied.total).toBe(applied.names);
});
