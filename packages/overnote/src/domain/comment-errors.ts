import { ErrorReporter, Schema } from "effect";

export class CommentNotFound extends Schema.TaggedError<CommentNotFound>()(
  "CommentNotFound",
  {},
  { httpApiStatus: 404 },
) {
  override readonly [ErrorReporter.ignore] = true;
}
