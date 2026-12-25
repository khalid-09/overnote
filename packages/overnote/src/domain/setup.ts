import { Schema } from "effect";
import { LinkToken } from "./link-token";
import { NewAccount } from "./person";

export const SetupStatus = Schema.Struct({
  /** Whether the first account can be created without a setup link. */
  open: Schema.Boolean,
  /** Whether this is a development server, where anyone may see the login. */
  development: Schema.Boolean,
});

export const CreateFirstAdmin = Schema.Struct({
  ...NewAccount.fields,
  token: Schema.optionalKey(LinkToken),
});

export type SetupStatus = typeof SetupStatus.Type;
export type CreateFirstAdmin = typeof CreateFirstAdmin.Type;
