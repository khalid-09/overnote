import { Effect, Option } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Authors } from "../services/authors";

export const SessionHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "session",
  Effect.fn(function* (handlers) {
    const authors = yield* Authors;

    return handlers.handle("current", () =>
      authors.current.pipe(
        Effect.map((author) => ({ author: Option.getOrNull(author) })),
      ),
    );
  }),
);
