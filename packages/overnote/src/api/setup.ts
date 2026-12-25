import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { SetupClosed } from "../domain/people-errors";
import { CreateFirstAdmin, SetupStatus } from "../domain/setup";

export class SetupApi extends HttpApiGroup.make("setup")
  .add(
    HttpApiEndpoint.get("status", "/", { success: SetupStatus }),

    HttpApiEndpoint.post("create", "/", {
      payload: CreateFirstAdmin,
      error: SetupClosed,
    }),
  )
  .prefix("/setup") {}
