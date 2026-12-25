import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Reviewers } from "../services/reviewers";

export const ReviewersHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "reviewers",
  Effect.fn(function* (handlers) {
    const reviewers = yield* Reviewers;

    return handlers
      .handle("list", () => reviewers.list)
      .handle("create", ({ payload }) => reviewers.create(payload))
      .handle("rename", ({ params, payload }) =>
        reviewers.rename(params.id, payload),
      )
      .handle("renewLink", ({ params }) => reviewers.renewLink(params.id))
      .handle("turnOff", ({ params }) => reviewers.turnOff(params.id));
  }),
);
