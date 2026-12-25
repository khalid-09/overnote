import { Schema } from "effect";

/** Nobody is logged in. */
export class Unauthorized extends Schema.TaggedError<Unauthorized>()(
  "Unauthorized",
  {},
  { httpApiStatus: 401 },
) {}

/** Logged in, but not allowed to do this. */
export class Forbidden extends Schema.TaggedError<Forbidden>()(
  "Forbidden",
  {},
  { httpApiStatus: 403 },
) {}

/** The first account exists already, or the setup link is wrong. */
export class SetupClosed extends Schema.TaggedError<SetupClosed>()(
  "SetupClosed",
  {},
  { httpApiStatus: 403 },
) {}

/** The link was used, turned off or has expired. */
export class LinkNotFound extends Schema.TaggedError<LinkNotFound>()(
  "LinkNotFound",
  {},
  { httpApiStatus: 404 },
) {}

export class InviteNotFound extends Schema.TaggedError<InviteNotFound>()(
  "InviteNotFound",
  {},
  { httpApiStatus: 404 },
) {}

export class UserNotFound extends Schema.TaggedError<UserNotFound>()(
  "UserNotFound",
  {},
  { httpApiStatus: 404 },
) {}

export class EmailTaken extends Schema.TaggedError<EmailTaken>()(
  "EmailTaken",
  {},
  { httpApiStatus: 409 },
) {}
