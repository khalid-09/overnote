import { PgClient } from "@effect/sql-pg";
import { sql } from "drizzle-orm";
import { makeWithDefaults } from "drizzle-orm/effect-postgres";
import { readMigrationsFromRecord } from "drizzle-orm/migrator.utils";
import { migrate } from "drizzle-orm/pg-core/effect/session";
import { Context, Duration, Effect, Exit, Layer, Redacted } from "effect";
import migrations from "virtual:overnote-migrations";
import type { PostgresAdapter } from "../../core/postgres-adapter";
import { DatabaseUrlMissing } from "./errors";

const MIGRATION_LOCK = sql`select pg_advisory_xact_lock(hashtextextended('overnote.migrations', 0))`;

const clientLayer = ({ url }: PostgresAdapter) => {
  return Layer.unwrap(
    Effect.gen(function* () {
      if (!url) return yield* new DatabaseUrlMissing();
      return PgClient.layer({ url: Redacted.make(url) });
    }),
  );
};

type Client = Effect.Success<ReturnType<typeof makeWithDefaults>>;

export type Transaction = Parameters<Parameters<Client["transaction"]>[0]>[0];

export class Database extends Context.Service<
  Database,
  {
    /** The Drizzle client, once the tables are up to date. */
    readonly client: Effect.Effect<Client>;
  }
>()("overnote/server/db/Database") {
  static readonly layer = (adapter: PostgresAdapter) =>
    Layer.effect(
      Database,
      Effect.gen(function* () {
        const db = yield* makeWithDefaults();
        // Drizzle's Postgres migrator only reads a folder, so the bundled SQL
        // goes to the function underneath it.
        const runMigrations = migrate(
          readMigrationsFromRecord(migrations),
          db._.session,
          {
            // Not read, but required by the type.
            migrationsFolder: "",
            // Kept apart from the app's own Drizzle history, and outside the
            // `overnote` schema, which the first migration creates.
            migrationsTable: "__overnote_migrations",
          },
        );
        // Servers that start together take turns. The lock ends with the
        // transaction, because poolers like Neon's can't hold one any longer.
        const migrated = db
          .transaction((tx) =>
            tx.execute(MIGRATION_LOCK).pipe(Effect.andThen(runMigrations)),
          )
          .pipe(
            Effect.as(db),
            Effect.orDie,
            Effect.withSpan("Database.migrate"),
          );
        // Only success is kept, so a database that was down is tried again.
        const client = yield* Effect.cachedWithTTL(migrated, (exit) =>
          Exit.isSuccess(exit) ? Duration.infinity : Duration.zero,
        );
        return Database.of({ client });
      }),
    ).pipe(Layer.provide(clientLayer(adapter)), Layer.orDie);
}
