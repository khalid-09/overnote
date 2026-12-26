import { and, eq, isNull } from "drizzle-orm";
import { Effect, Layer } from "effect";
import type { PostgresAdapter } from "../core/postgres-adapter";
import { UserId } from "../domain/person";
import { Database } from "./db/database";
import { users } from "./db/schema";
import { LinkTokens } from "./services/link-tokens";
import { PasswordResets } from "./services/password-resets";

const makeToken = Effect.fn("makeResetToken")(
  function* (email: string) {
    const db = yield* (yield* Database).client;
    const [user] = yield* db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.disabledAt)))
      .pipe(Effect.orDie);

    const { id } = yield* Effect.fromNullishOr(user);
    const { token } = yield* (yield* PasswordResets).create(UserId.make(id));
    return token;
  },
  Effect.catchTags({
    NoSuchElementError: () => Effect.succeed(null),
    UserNotFound: () => Effect.succeed(null),
  }),
);

/** Answers `null` when nobody on the team uses that email. */
export const makeResetToken = (
  db: PostgresAdapter,
  email: string,
): Promise<string | null> =>
  makeToken(email.trim().toLowerCase()).pipe(
    Effect.provide(
      PasswordResets.layer.pipe(
        // Reset tokens are random, so the site's secret isn't needed.
        Layer.provide(LinkTokens.layer(crypto.randomUUID())),
        Layer.provideMerge(Database.layer(db)),
      ),
    ),
    Effect.runPromise,
  );
