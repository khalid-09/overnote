import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { ReviewerNotFound } from "../domain/people-errors";
import { Reviewer, ReviewerId, ReviewerInput } from "../domain/reviewer";
import { AdminOnly } from "./admin-only";

export class ReviewersApi extends HttpApiGroup.make("reviewers")
  .add(
    HttpApiEndpoint.get("list", "/", { success: Schema.Array(Reviewer) }),

    HttpApiEndpoint.post("create", "/", {
      payload: ReviewerInput,
      success: Reviewer,
    }),

    HttpApiEndpoint.patch("rename", "/:id", {
      params: { id: ReviewerId },
      payload: ReviewerInput,
      success: Reviewer,
      error: ReviewerNotFound,
    }),

    HttpApiEndpoint.post("renewLink", "/:id/new-link", {
      params: { id: ReviewerId },
      success: Reviewer,
      error: ReviewerNotFound,
    }),

    HttpApiEndpoint.post("turnOff", "/:id/turn-off", {
      params: { id: ReviewerId },
      success: Reviewer,
      error: ReviewerNotFound,
    }),
  )
  .middleware(AdminOnly)
  .prefix("/reviewers") {}
