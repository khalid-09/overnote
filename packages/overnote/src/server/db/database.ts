import { PgClient } from "@effect/sql-pg";
import {
  makeWithDefaults,
  type EffectPgDatabase,
} from "drizzle-orm/effect-postgres";
import { readMigrationsFromRecord } from "drizzle-orm/migrator.utils";
import { migrate } from "drizzle-orm/pg-core/effect/session";
import { Context, Effect, Layer, Redacted, Schema } from "effect";
import migrations from "virtual:overnote-migrations";
import type { PostgresAdapter } from "../../core/postgres-adapter";

export class DatabaseUrlMissing extends Schema.TaggedError<DatabaseUrlMissing>()(
  "DatabaseUrlMissing",
  {},
) {
  override get message(): string {
    return "Overnote needs a database URL. Set DATABASE_URL.";
  }
}

const clientLayer = ({ url }: PostgresAdapter) =>
  Layer.unwrap(
    Effect.gen(function* () {
      if (!url) return yield* new DatabaseUrlMissing();
      return PgClient.layer({ url: Redacted.make(url) });
    }),
  );

export class Database extends Context.Service<Database, EffectPgDatabase>()(
  "overnote/server/db/Database",
) {
  /** Connects to Postgres and brings the tables up to date. */
  static readonly layer = (adapter: PostgresAdapter) =>
    Layer.effect(
      Database,
      Effect.gen(function* () {
        const db = yield* makeWithDefaults();
        // Drizzle's Postgres migrator only reads a folder, so the bundled SQL
        // goes to the function underneath it.
        yield* migrate(readMigrationsFromRecord(migrations), db._.session, {
          // Not read, but required by the type.
          migrationsFolder: "",
          // Kept apart from the app's own Drizzle history, and outside the
          // `overnote` schema, which the first migration creates.
          migrationsTable: "__overnote_migrations",
        });
        return Database.of(db);
      }),
    ).pipe(Layer.provide(clientLayer(adapter)));
}
