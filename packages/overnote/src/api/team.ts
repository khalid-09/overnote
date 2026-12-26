import { Schema } from "effect";
import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { User } from "../domain/person";
import { AdminOnly } from "./admin-only";

export class TeamApi extends HttpApiGroup.make("team")
  .add(HttpApiEndpoint.get("list", "/", { success: Schema.Array(User) }))
  .middleware(AdminOnly)
  .prefix("/team") {}
