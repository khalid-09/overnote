// Empties Overnote's tables in the demo app's database and keeps the tables.

import { createInterface } from "node:readline/promises";
import { PgClient } from "@effect/sql-pg";
import nextEnv from "@next/env";
import { Effect, Redacted } from "effect";

nextEnv.loadEnvConfig("../../apps/demo", true);

const url = process.env["DATABASE_URL"];
if (!url)
  throw new Error("DATABASE_URL is missing. Set it in apps/demo/.env.local.");

const confirm = async (question: string): Promise<boolean> => {
  if (process.argv.includes("--force")) return true;
  if (!process.stdin.isTTY) return false;

  const prompt = createInterface(process.stdin, process.stdout);
  const answer = await prompt.question(`${question} (y/N) `);
  prompt.close();
  return answer.trim().toLowerCase() === "y";
};

const reset = Effect.gen(function* () {
  const sql = yield* PgClient.PgClient;

  const tables = yield* sql<{ name: string }>`
    select format('%I.%I', schemaname, tablename) as name
    from pg_tables where schemaname = 'overnote'`;
  if (tables.length === 0) return "There are no Overnote tables yet.";

  const [counts] = yield* sql<{ users: number; comments: number }>`
    select
      (select count(*)::int from overnote.users) as users,
      (select count(*)::int from overnote.comments) as comments`;

  const { host, pathname } = new URL(url);
  const isConfirmed = yield* Effect.promise(() =>
    confirm(
      `Delete everything in ${host}${pathname}, including ${counts?.users} users and ${counts?.comments} comments? This can't be undone.`,
    ),
  );
  if (!isConfirmed)
    return "Nothing was deleted. Pass --force to skip the question.";

  yield* sql.unsafe(
    `truncate ${tables.map(({ name }) => name).join(", ")} cascade`,
  );
  return "Overnote's tables are empty.";
});

console.log(
  await Effect.runPromise(
    reset.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(url) }))),
  ),
);
