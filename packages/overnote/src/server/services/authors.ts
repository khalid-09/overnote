import { Context, Effect, Layer, Option } from "effect";
import { HttpServerRequest } from "effect/http";
import { Author } from "../../domain/author";
import { readReviewerCookie } from "../reviewer-cookie";
import { Auth } from "./auth";
import { Reviewers } from "./reviewers";

export class Authors extends Context.Service<
  Authors,
  {
    /** Who is making the request. A team login wins over a reviewer link. */
    readonly current: Effect.Effect<
      Option.Option<Author>,
      never,
      HttpServerRequest.HttpServerRequest | HttpServerRequest.ParsedSearchParams
    >;
  }
>()("overnote/server/services/Authors") {
  static readonly layer = Layer.effect(
    Authors,
    Effect.gen(function* () {
      const auth = yield* Auth;
      const reviewers = yield* Reviewers;

      const currentUser = Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        const user = yield* auth.currentUser(new Headers(request.headers));
        const { id, name, role } = yield* Effect.fromOption(user);
        return Author.cases.User.make({ id, name, role });
      });

      const currentReviewer = Effect.gen(function* () {
        const { id, name } = yield* reviewers.find(yield* readReviewerCookie);
        return Author.cases.Reviewer.make({ id, name });
      });

      const current = currentUser.pipe(
        Effect.catchTag("NoSuchElementError", () => currentReviewer),
        Effect.option,
        Effect.withSpan("Authors.current"),
      );

      return Authors.of({ current });
    }),
  );
}
