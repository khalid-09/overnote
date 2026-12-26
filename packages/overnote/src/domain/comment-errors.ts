import { ErrorReporter, Schema } from "effect";

/** The comment is gone, or it is someone else's. */
export class CommentNotFound extends Schema.TaggedError<CommentNotFound>()(
  "CommentNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}

/** The reply is gone, or it is someone else's. */
export class ReplyNotFound extends Schema.TaggedError<ReplyNotFound>()(
  "ReplyNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}
