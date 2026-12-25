import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { LinkToken } from "../domain/link-token";
import { LinkNotFound, Unauthorized } from "../domain/people-errors";
import { ReviewerIdentity } from "../domain/reviewer";

export class ReviewerSessionApi extends HttpApiGroup.make("reviewerSession")
  .add(
    HttpApiEndpoint.get("current", "/", {
      success: ReviewerIdentity,
      error: Unauthorized,
    }),

    HttpApiEndpoint.post("start", "/", {
      payload: Schema.Struct({ token: LinkToken }),
      success: ReviewerIdentity,
      error: LinkNotFound,
    }),

    HttpApiEndpoint.delete("end", "/"),
  )
  .prefix("/reviewer-session") {}
