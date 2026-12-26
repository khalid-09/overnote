import { sql } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";
import { SetupClosed } from "../../domain/people-errors";
import type { CreateFirstAdmin } from "../../domain/setup";
import { Database } from "../db/database";
import { insertUser } from "../db/insert-user";
import { users } from "../db/schema";
import { LinkTokens } from "./link-tokens";

export class Setup extends Context.Service<
  Setup,
  {
    /**
     * Whether anyone here can create the first account. On a live site without
     * one, checking also prints the setup link to the server's log.
     */
    readonly isOpen: Effect.Effect<boolean>;
    readonly isDevelopment: boolean;
    create(input: CreateFirstAdmin): Effect.Effect<void, SetupClosed>;
  }
>()("overnote/server/services/Setup") {
  static readonly layer = Layer.effect(
    Setup,
    Effect.gen(function* () {
      const database = yield* Database;
      const tokens = yield* LinkTokens;
      const isDevelopment = process.env["NODE_ENV"] === "development";

      // Leaves out the site's address: it would come from the request, where a
      // stranger could swap in their own and collect the token.
      const logLink = yield* Effect.cached(
        Effect.logInfo(
          `Overnote: to create the first admin, open your site with #overnote=setup-${tokens.setup} at the end of the address.`,
        ),
      );

      const isOpen = Effect.gen(function* () {
        const db = yield* database.client;
        const count = yield* db.$count(users).pipe(Effect.orDie);

        if (count > 0) return false;
        if (!isDevelopment) yield* logLink;
        return isDevelopment;
      }).pipe(Effect.withSpan("Setup.isOpen"));

      const create = Effect.fn("Setup.create")(
        function* ({ token = "", ...account }: CreateFirstAdmin) {
          if (!isDevelopment && !tokens.isSame(token, tokens.setup)) {
            return yield* new SetupClosed();
          }

          const db = yield* database.client;

          return yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              // Two people can submit at once. The second waits here, then
              // sees the first one's account.
              yield* tx.execute(
                sql`lock table ${users} in share row exclusive mode`,
              );

              const count = yield* tx.$count(users);
              if (count > 0) return yield* new SetupClosed();
              return yield* insertUser(tx, account, "admin");
            }),
          );
        },
        Effect.catchTags({
          // Can't happen while there are no users.
          EmailTaken: Effect.die,
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      return Setup.of({ isOpen, isDevelopment, create });
    }),
  );
}
