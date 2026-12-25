import { hashPassword } from "better-auth/crypto";
import { Effect } from "effect";
import { EmailTaken } from "../../domain/people-errors";
import type { NewAccount, Role } from "../../domain/person";
import type { Transaction } from "./database";
import { accounts, users } from "./schema";

/** Adds a user with a password that Better Auth can log them in with. */
export const insertUser = Effect.fn("insertUser")(function* (
  tx: Transaction,
  { name, email, password }: NewAccount,
  role: Role,
) {
  const { id } = yield* tx
    .insert(users)
    .values({ name, email, role })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id })
    .pipe(
      Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
      Effect.catchTag("NoSuchElementError", () => new EmailTaken()),
    );

  const hash = yield* Effect.promise(() => hashPassword(password));

  yield* tx.insert(accounts).values({
    userId: id,
    accountId: id,
    providerId: "credential",
    password: hash,
  });
});
