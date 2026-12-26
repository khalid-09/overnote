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

export const ReviewerInput = Schema.Struct({ name: Name });

export const ReviewerIdentity = Schema.Struct({ id: ReviewerId, name: Name });

export type ReviewerId = typeof ReviewerId.Type;
export type Reviewer = typeof Reviewer.Type;
export type ReviewerInput = typeof ReviewerInput.Type;
export type ReviewerIdentity = typeof ReviewerIdentity.Type;
