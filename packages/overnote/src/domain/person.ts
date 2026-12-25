import { Schema, SchemaTransformation } from "effect";
import { MAX_NAME, MAX_PASSWORD, MIN_PASSWORD } from "./limits";

export const UserId = Schema.String.check(Schema.isUUID()).pipe(
  Schema.brand("UserId"),
);

export const Role = Schema.Literals(["admin", "member"]);

export const Name = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isBetweenLength(1, MAX_NAME),
);

// The pattern Better Auth logs people in with. Anything looser would create
// accounts that can't log in.
const EMAIL =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export const Email = Schema.String.check(
  Schema.isMaxLength(254),
  Schema.isPattern(EMAIL),
).pipe(Schema.decode(SchemaTransformation.toLowerCase()));

export const Password = Schema.String.check(
  Schema.isBetweenLength(MIN_PASSWORD, MAX_PASSWORD),
);

export const User = Schema.Struct({
  id: UserId,
  name: Name,
  email: Schema.String,
  role: Role,
});

/** What someone fills in to get an account. */
export const NewAccount = Schema.Struct({
  name: Name,
  email: Email,
  password: Password,
});

export type UserId = typeof UserId.Type;
export type Role = typeof Role.Type;
export type User = typeof User.Type;
export type NewAccount = typeof NewAccount.Type;
