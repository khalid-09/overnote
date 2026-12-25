import { Effect, Option } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Author } from "../../domain/author";
import { Authors } from "../services/authors";
import { Reviewers } from "../services/reviewers";

export const SessionHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "session",
  Effect.fn(function* (handlers) {
    const authors = yield* Authors;
    const reviewers = yield* Reviewers;

    // The widget asks this on every page load, so it counts as a visit.
    const recordVisit = Author.match({
      User: () => Effect.void,
      Reviewer: ({ id }) => reviewers.recordVisit(id),
    });

    return handlers.handle("current", () =>
      authors.current.pipe(
        Effect.tap(
          Option.match({ onNone: () => Effect.void, onSome: recordVisit }),
        ),
        Effect.map((author) => ({ author: Option.getOrNull(author) })),
      ),
    );
  }),
);
