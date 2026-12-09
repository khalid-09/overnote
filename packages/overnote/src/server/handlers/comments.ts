import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Comments } from "../services/comments";

export const CommentsHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "comments",
  Effect.fn(function* (handlers) {
    const comments = yield* Comments;

    return handlers
      .handle("list", ({ query }) => comments.list(query.path))
      .handle("create", ({ payload }) => comments.create(payload))
      .handle("update", ({ params, payload }) =>
        comments.update(params.id, payload),
      )
      .handle("remove", ({ params }) => comments.remove(params.id));
  }),
);
