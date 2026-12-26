import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { CurrentAuthor } from "../../api/signed-in";
import { Replies } from "../services/replies";

export const RepliesHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "replies",
  Effect.fn(function* (handlers) {
    const replies = yield* Replies;

    return handlers
      .handle("create", ({ payload }) =>
        CurrentAuthor.use((author) => replies.create(author, payload)),
      )
      .handle("update", ({ params, payload }) =>
        CurrentAuthor.use((author) =>
          replies.update(author, params.id, payload),
        ),
      )
      .handle("remove", ({ params }) =>
        CurrentAuthor.use((author) => replies.remove(author, params.id)),
      );
  }),
);
