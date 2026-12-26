import { Context } from "effect";
import { HttpApiMiddleware } from "effect/http-api";
import { Forbidden, Unauthorized } from "../domain/people-errors";
import type { User } from "../domain/person";

export class CurrentUser extends Context.Service<CurrentUser, User>()(
  "overnote/api/CurrentUser",
) {}

export class AdminOnly extends HttpApiMiddleware.Service<
  AdminOnly,
  { provides: CurrentUser }
>()("overnote/api/AdminOnly", { error: [Unauthorized, Forbidden] }) {}
