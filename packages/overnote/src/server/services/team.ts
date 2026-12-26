import { asc, isNull } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";
import { UserId, type User } from "../../domain/person";
import { Database } from "../db/database";
import { users } from "../db/schema";

export class Team extends Context.Service<
  Team,
  {
    /** Everyone with a login, oldest first. Removed people aren't included. */
    readonly list: Effect.Effect<ReadonlyArray<User>>;
  }
>()("overnote/server/services/Team") {
  static readonly layer = Layer.effect(
    Team,
    Effect.gen(function* () {
      const database = yield* Database;

      const list = Effect.gen(function* () {
        const db = yield* database.client;
        const rows = yield* db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            role: users.role,
          })
          .from(users)
          .where(isNull(users.disabledAt))
          .orderBy(asc(users.createdAt))
          .pipe(Effect.orDie);

        return rows.map(({ id, name, email, role }) => ({
          id: UserId.make(id),
          name,
          email,
          role,
        }));
      }).pipe(Effect.withSpan("Team.list"));

      return Team.of({ list });
    }),
  );
}
