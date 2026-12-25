import { Schema } from "effect";
import { LinkToken } from "./link-token";
import { Name } from "./person";

export const ReviewerId = Schema.String.check(Schema.isUUID()).pipe(
  Schema.brand("ReviewerId"),
);

export const Reviewer = Schema.Struct({
  id: ReviewerId,
  name: Name,
  /** Missing while the link is turned off. */
  token: Schema.NullOr(LinkToken),
  lastSeenAt: Schema.NullOr(Schema.DateTimeUtc),
});

/** What an admin fills in to add or rename a reviewer. */
export const ReviewerInput = Schema.Struct({ name: Name });

/** Who a reviewer's link belongs to. */
export const ReviewerIdentity = Schema.Struct({ id: ReviewerId, name: Name });

export type ReviewerId = typeof ReviewerId.Type;
export type Reviewer = typeof Reviewer.Type;
export type ReviewerInput = typeof ReviewerInput.Type;
export type ReviewerIdentity = typeof ReviewerIdentity.Type;
