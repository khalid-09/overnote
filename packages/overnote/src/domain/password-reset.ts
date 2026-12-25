import { Schema } from "effect";
import { LinkToken } from "./link-token";
import { Password, UserId } from "./person";

export const CreatePasswordReset = Schema.Struct({ userId: UserId });

export const CreatedPasswordReset = Schema.Struct({
  token: LinkToken,
  expiresAt: Schema.DateTimeUtc,
});

export const PasswordResetPreview = Schema.Struct({ email: Schema.String });

export const UsePasswordReset = Schema.Struct({
  token: LinkToken,
  password: Password,
});

export type CreatedPasswordReset = typeof CreatedPasswordReset.Type;
export type PasswordResetPreview = typeof PasswordResetPreview.Type;
export type UsePasswordReset = typeof UsePasswordReset.Type;
