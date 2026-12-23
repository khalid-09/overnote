import { Effect } from "effect";
import { effectPgCodecs } from "drizzle-orm/effect-postgres/codecs";
import { drizzle, type PgRemoteDatabase } from "drizzle-orm/pg-proxy";
import type { Database } from "./database";

/**
 * A promise-based Drizzle client for libraries that can't run effects. It
 * shares the Effect client's connections, and waits for the same migration.
 */
export const makePromiseClient = (
  database: Database["Service"],
): PgRemoteDatabase =>
  drizzle(
    async (query, params, method) => {
      // Drizzle wants an array here, but reads the row count off `raw`.
      const rows: any = await Effect.runPromise(
        Effect.gen(function* () {
          const { $client } = yield* database.client;
          const statement = $client.unsafe(query, params);
          return yield* method === "all" ? statement.values : statement.raw;
        }),
      );
      return { rows };
    },
    { codecs: effectPgCodecs },
  );
