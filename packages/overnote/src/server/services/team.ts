import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
import { Forbidden, UserNotFound } from "../../domain/people-errors";
import { UserId, type User } from "../../domain/person";
import { Database } from "../db/database";
import { accounts, invites, sessions, users } from "../db/schema";
import { deleteResets } from "./password-resets";

export class Team extends Context.Service<
  Team,
  {
    /** Everyone with a login, oldest first. Removed people aren't included. */
    readonly list: Effect.Effect<ReadonlyArray<User>>;
    /** Ends every way in for them. What they wrote stays, with their name. */
    remove(
      you: UserId,
      id: UserId,
    ): Effect.Effect<void, Forbidden | UserNotFound>;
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

      const remove = Effect.fn("Team.remove")(
        function* (you: UserId, id: UserId) {
          if (you === id) return yield* new Forbidden();

          const db = yield* database.client;
          const now = yield* DateTime.nowAsDate;

          return yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              // Two admins removing each other at once would leave nobody. The
              // second waits here, then finds they were removed.
              const present = yield* tx
                .select({ id: users.id })
                .from(users)
                .where(
                  and(inArray(users.id, [you, id]), isNull(users.disabledAt)),
                )
                .orderBy(asc(users.id))
                .for("update");
              const isPresent = (person: UserId) =>
                present.some((row) => row.id === person);

              if (!isPresent(you)) yield* new Forbidden();
              if (!isPresent(id)) yield* new UserNotFound();

              // The email is freed, so they can be invited again.
              yield* tx
                .update(users)
                .set({ email: id, disabledAt: now, updatedAt: now })
                .where(eq(users.id, id));
              yield* tx.delete(sessions).where(eq(sessions.userId, id));
              yield* tx.delete(accounts).where(eq(accounts.userId, id));
              yield* deleteResets(tx, id);
              // They could have kept one of these links for themselves.
              yield* tx.delete(invites).where(eq(invites.invitedBy, id));
            }),
          );
        },
        Effect.catchTags({
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      return Team.of({ list, remove });
    }),
  );
}
