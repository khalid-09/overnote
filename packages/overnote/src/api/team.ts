import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { UserNotFound } from "../domain/people-errors";
import { User, UserId } from "../domain/person";
import { AdminOnly } from "./admin-only";

export class TeamApi extends HttpApiGroup.make("team")
  .add(
    HttpApiEndpoint.get("list", "/", { success: Schema.Array(User) }),
    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: UserId },
      error: UserNotFound,
    }),
  )
  .middleware(AdminOnly)
  .prefix("/team") {}
