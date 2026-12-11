import { Schema } from "effect";
import { MAX_ANCHOR_SELECTOR, MAX_ANCHOR_TEXT } from "./limits";

export const CommentId = Schema.String.check(Schema.isUUID()).pipe(
  Schema.brand("CommentId"),
);

// Limits keep one request from filling the database with a huge row.
const Body = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isBetweenLength(1, 5000),
);

const Path = Schema.String.check(Schema.isBetweenLength(1, 2048));

const Fraction = Schema.Finite.check(
  Schema.isBetween({ minimum: 0, maximum: 1 }),
);

// Where a comment points, as fractions of the element's box, so the pin keeps
// its spot when the element moves or resizes.
export const Anchor = Schema.Struct({
  selector: Schema.String.check(Schema.isMaxLength(MAX_ANCHOR_SELECTOR)),
  text: Schema.String.check(Schema.isMaxLength(MAX_ANCHOR_TEXT)),
  x: Fraction,
  y: Fraction,
});

export const Comment = Schema.Struct({
  id: CommentId,
  path: Path,
  body: Body,
  anchor: Anchor,
  createdAt: Schema.DateTimeUtc,
  editedAt: Schema.NullOr(Schema.DateTimeUtc),
});

export const CreateComment = Schema.Struct({
  path: Path,
  body: Body,
  anchor: Anchor,
});

export const UpdateComment = Schema.Struct({ body: Body });

export type CommentId = typeof CommentId.Type;
export type Comment = typeof Comment.Type;
export type CreateComment = typeof CreateComment.Type;
export type UpdateComment = typeof UpdateComment.Type;
