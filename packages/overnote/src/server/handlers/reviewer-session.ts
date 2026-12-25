import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Unauthorized } from "../../domain/people-errors";
import {
  clearReviewerCookie,
  readReviewerCookie,
  setReviewerCookie,
} from "../reviewer-cookie";
import { Reviewers } from "../services/reviewers";

export const ReviewerSessionHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "reviewerSession",
  Effect.fn(function* (handlers) {
    const reviewers = yield* Reviewers;

    return handlers
      .handle("current", () =>
        readReviewerCookie.pipe(
          Effect.flatMap((token) => reviewers.visit(token)),
          Effect.catchTag("LinkNotFound", () => new Unauthorized()),
        ),
      )
      .handle("start", ({ payload }) =>
        reviewers
          .visit(payload.token)
          .pipe(Effect.tap(() => setReviewerCookie(payload.token))),
      )
      .handle("end", () => clearReviewerCookie);
  }),
);
