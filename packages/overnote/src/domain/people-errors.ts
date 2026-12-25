import { ErrorReporter, Schema } from "effect";

/** Nobody is logged in. */
export class Unauthorized extends Schema.TaggedError<Unauthorized>()(
  "Unauthorized",
  {},
  { httpApiStatus: 401 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

/** Logged in, but not allowed to do this. */
export class Forbidden extends Schema.TaggedError<Forbidden>()(
  "Forbidden",
  {},
  { httpApiStatus: 403 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

/** The first account exists already, or the setup link is wrong. */
export class SetupClosed extends Schema.TaggedError<SetupClosed>()(
  "SetupClosed",
  {},
  { httpApiStatus: 403 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

/** The link was used, turned off or has expired. */
export class LinkNotFound extends Schema.TaggedError<LinkNotFound>()(
  "LinkNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

export class InviteNotFound extends Schema.TaggedError<InviteNotFound>()(
  "InviteNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

export class UserNotFound extends Schema.TaggedError<UserNotFound>()(
  "UserNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

export class EmailTaken extends Schema.TaggedError<EmailTaken>()(
  "EmailTaken",
  {},
  { httpApiStatus: 409 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

export class ReviewerNotFound extends Schema.TaggedError<ReviewerNotFound>()(
  "ReviewerNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}
