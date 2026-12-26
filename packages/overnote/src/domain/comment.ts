import { Schema } from "effect";
import { MAX_ANCHOR_SELECTOR, MAX_ANCHOR_TEXT } from "./limits";
import { Name } from "./person";

export const CommentId = Schema.String.check(Schema.isUUID()).pipe(
  Schema.brand("CommentId"),
);

// Limits keep one request from filling the database with a huge row.
const Body = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isBetweenLength(1, 5000),
);

const Path = Schema.String.check(Schema.isBetweenLength(1, 2048));

// x and y are fractions of the element's box. They fall outside 0–1 on blank
// space, where a click lands past the box of `html` or `body`.
export const Anchor = Schema.Struct({
  selector: Schema.String.check(Schema.isMaxLength(MAX_ANCHOR_SELECTOR)),
  text: Schema.String.check(Schema.isMaxLength(MAX_ANCHOR_TEXT)),
  x: Schema.Finite,
  y: Schema.Finite,
});

/** Who wrote a comment. Reviewers see this too, so it holds no email. */
export const CommentAuthor = Schema.Struct({
  /** A team member's or a reviewer's id. */
  id: Schema.String.check(Schema.isUUID()),
  name: Name,
});

export const Comment = Schema.Struct({
  id: CommentId,
  path: Path,
  body: Body,
  anchor: Anchor,
  /** Missing on comments from before login. */
  author: Schema.NullOr(CommentAuthor),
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
export type CommentAuthor = typeof CommentAuthor.Type;
export type Comment = typeof Comment.Type;
export type CreateComment = typeof CreateComment.Type;
export type UpdateComment = typeof UpdateComment.Type;
