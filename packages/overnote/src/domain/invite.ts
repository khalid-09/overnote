import { Schema } from "effect";
import { LinkToken } from "./link-token";
import { Name, NewAccount, Role } from "./person";

export const InviteId = Schema.String.check(Schema.isUUID()).pipe(
  Schema.brand("InviteId"),
);

export const Invite = Schema.Struct({
  id: InviteId,
  name: Name,
  role: Role,
  expiresAt: Schema.DateTimeUtc,
});

export const CreateInvite = Schema.Struct({ name: Name, role: Role });

/** The only time the token is readable. The database keeps its hash. */
export const CreatedInvite = Schema.Struct({
  ...Invite.fields,
  token: LinkToken,
});

/** What the person opening the link sees before joining. */
export const InvitePreview = Schema.Struct({
  name: Name,
  role: Role,
  invitedBy: Name,
});

export const AcceptInvite = Schema.Struct({
  ...NewAccount.fields,
  token: LinkToken,
});

export type InviteId = typeof InviteId.Type;
export type Invite = typeof Invite.Type;
export type CreateInvite = typeof CreateInvite.Type;
export type CreatedInvite = typeof CreatedInvite.Type;
export type InvitePreview = typeof InvitePreview.Type;
export type AcceptInvite = typeof AcceptInvite.Type;
