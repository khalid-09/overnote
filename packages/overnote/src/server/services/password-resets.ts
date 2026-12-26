import { hashPassword } from "better-auth/crypto";
import { and, eq, gt, isNull, like, sql } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
import type {
  CreatedPasswordReset,
  PasswordResetPreview,
  UsePasswordReset,
} from "../../domain/password-reset";
import { LinkNotFound, UserNotFound } from "../../domain/people-errors";
import type { UserId } from "../../domain/person";
import { Database, type Transaction } from "../db/database";
import { accounts, sessions, users, verifications } from "../db/schema";
import { LinkTokens } from "./link-tokens";

const LIFETIME = { days: 1 };

// Better Auth shares this table, so our rows are marked.
const PREFIX = "overnote-reset:";

export const deleteResets = (tx: Transaction, userId: UserId) =>
  tx
    .delete(verifications)
    .where(
      and(
        eq(verifications.value, userId),
        like(verifications.identifier, `${PREFIX}%`),
      ),
    );

export class PasswordResets extends Context.Service<
  PasswordResets,
  {
    /** Makes a reset link's token. The person's earlier ones stop working. */
    create(userId: UserId): Effect.Effect<CreatedPasswordReset, UserNotFound>;
    preview(token: string): Effect.Effect<PasswordResetPreview, LinkNotFound>;
    /** Changes the password and logs the person out everywhere. */
    use(input: UsePasswordReset): Effect.Effect<void, LinkNotFound>;
  }
>()("overnote/server/services/PasswordResets") {
  static readonly layer = Layer.effect(
    PasswordResets,
    Effect.gen(function* () {
      const database = yield* Database;
      const tokens = yield* LinkTokens;

      const create = Effect.fn("PasswordResets.create")(
        function* (userId: UserId) {
          const db = yield* database.client;
          const { token, hash } = yield* tokens.create;
          const expiresAt = DateTime.add(yield* DateTime.now, LIFETIME);

          yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              // Locks the person's row, so two links made at once can't both
              // survive.
              yield* tx
                .select({ id: users.id })
                .from(users)
                .where(and(eq(users.id, userId), isNull(users.disabledAt)))
                .for("update")
                .pipe(Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])));

              yield* deleteResets(tx, userId);

              yield* tx.insert(verifications).values({
                identifier: PREFIX + hash,
                value: userId,
                expiresAt: DateTime.toDate(expiresAt),
              });
            }),
          );

          return { token, expiresAt };
        },
        Effect.catchTags({
          NoSuchElementError: () => new UserNotFound(),
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      const isUsable = Effect.fnUntraced(function* (token: string) {
        const hash = yield* tokens.hash(token);
        const now = yield* DateTime.nowAsDate;
        return and(
          eq(verifications.identifier, PREFIX + hash),
          gt(verifications.expiresAt, now),
        );
      });

      const preview = Effect.fn("PasswordResets.preview")(function* (
        token: string,
      ) {
        const db = yield* database.client;

        const [row] = yield* db
          .select({ email: users.email })
          .from(verifications)
          .innerJoin(users, eq(sql`${users.id}::text`, verifications.value))
          .where(and(yield* isUsable(token), isNull(users.disabledAt)))
          .pipe(Effect.orDie);

        if (!row) return yield* new LinkNotFound();
        return row;
      });

      const use = Effect.fn("PasswordResets.use")(
        function* ({ token, password }: UsePasswordReset) {
          const db = yield* database.client;
          const usable = yield* isUsable(token);
          const updatedAt = yield* DateTime.nowAsDate;

          yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              const { userId } = yield* tx
                .delete(verifications)
                .where(usable)
                .returning({ userId: verifications.value })
                .pipe(Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])));

              const hash = yield* Effect.promise(() => hashPassword(password));

              yield* tx
                .update(accounts)
                .set({ password: hash, updatedAt })
                .where(
                  and(
                    eq(accounts.userId, userId),
                    eq(accounts.providerId, "credential"),
                  ),
                );
              yield* tx.delete(sessions).where(eq(sessions.userId, userId));
            }),
          );
        },
        Effect.catchTags({
          NoSuchElementError: () => new LinkNotFound(),
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      return PasswordResets.of({ create, preview, use });
    }),
  );
}
