import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { CurrentAuthor } from "../../api/signed-in";
import { Comments } from "../services/comments";

export const CommentsHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "comments",
  Effect.fn(function* (handlers) {
    const comments = yield* Comments;

    return handlers
      .handle("list", ({ query }) => comments.list(query.path))
      .handle("create", ({ payload }) =>
        CurrentAuthor.use((author) => comments.create(author, payload)),
      )
      .handle("update", ({ params, payload }) =>
        CurrentAuthor.use((author) =>
          comments.update(author, params.id, payload),
        ),
      )
      .handle("resolve", ({ params }) =>
        CurrentAuthor.use((author) => comments.resolve(author, params.id)),
      )
      .handle("reopen", ({ params }) =>
        CurrentAuthor.use((author) => comments.reopen(author, params.id)),
      )
      .handle("remove", ({ params }) =>
        CurrentAuthor.use((author) => comments.remove(author, params.id)),
      );
  }),
);
