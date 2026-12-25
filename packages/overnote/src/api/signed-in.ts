import { Context } from "effect";
import { HttpApiMiddleware } from "effect/http-api";
import type { Author } from "../domain/author";
import { Unauthorized } from "../domain/people-errors";

/** The team member or reviewer making the request. */
export class CurrentAuthor extends Context.Service<CurrentAuthor, Author>()(
  "overnote/api/CurrentAuthor",
) {}

/** Lets through anyone with a login or a reviewer link. */
export class SignedIn extends HttpApiMiddleware.Service<
  SignedIn,
  { provides: CurrentAuthor }
>()("overnote/api/SignedIn", { error: Unauthorized }) {}
