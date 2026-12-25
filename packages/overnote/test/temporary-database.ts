import { PgClient } from "@effect/sql-pg";
import { ManagedRuntime, Redacted } from "effect";

const connect = (url: string) => {
  const runtime = ManagedRuntime.make(
    PgClient.layer({ url: Redacted.make(url) }),
  );
  return {
    query: (query: string, values?: unknown[]) =>
      runtime.runPromise(
        PgClient.PgClient.use((client) => client.unsafe<any>(query, values)),
      ),
    close: () => runtime.dispose(),
  };
};

/**
 * An empty database next to the shared one, for tests that depend on there
 * being no users yet.
 */
export const createTemporaryDatabase = async () => {
  const shared = connect(process.env["DATABASE_URL"] ?? "");
  const name = `overnote_test_${crypto.randomUUID().replaceAll("-", "")}`;
  await shared.query(`create database ${name}`);

  const url = new URL(process.env["DATABASE_URL"] ?? "");
  url.pathname = `/${name}`;
  const { query, close } = connect(url.href);

  return {
    url: url.href,
    query,
    drop: async () => {
      await close();
      await shared.query(`drop database ${name} with (force)`);
      await shared.close();
    },
  };
};
