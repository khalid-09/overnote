import { Context } from "effect";
import { HttpApiMiddleware } from "effect/http-api";
import { Forbidden, Unauthorized } from "../domain/people-errors";
import type { User } from "../domain/person";

/** The logged-in person making the request. */
export class CurrentUser extends Context.Service<CurrentUser, User>()(
  "overnote/api/CurrentUser",
) {}

/** Lets only a logged-in admin through. */
export class AdminOnly extends HttpApiMiddleware.Service<
  AdminOnly,
  { provides: CurrentUser }
>()("overnote/api/AdminOnly", { error: [Unauthorized, Forbidden] }) {}
