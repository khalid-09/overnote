import { Effect, Layer } from "effect";
import { CurrentAuthor, SignedIn } from "../../api/signed-in";
import { Unauthorized } from "../../domain/people-errors";
import { Authors } from "../services/authors";

export const SignedInLive = Layer.effect(
  SignedIn,
  Effect.gen(function* () {
    const authors = yield* Authors;

    return SignedIn.of(
      Effect.fn("SignedIn")(function* (httpEffect) {
        const author = yield* authors.current.pipe(
          Effect.flatMap(Effect.fromOption),
          Effect.catchTag("NoSuchElementError", () => new Unauthorized()),
        );

        return yield* Effect.provideService(httpEffect, CurrentAuthor, author);
      }),
    );
  }),
);
