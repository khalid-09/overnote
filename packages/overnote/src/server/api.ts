// The API contract: endpoints, inputs and outputs, with no implementation.
// Kept apart from the handlers so a typed client can import it without
// pulling in server code.
import { Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";

export class SystemApi extends HttpApiGroup.make("system", {
  topLevel: true,
}).add(
  HttpApiEndpoint.get("health", "/health", {
    success: Schema.Struct({ ok: Schema.Boolean }),
  }),
) {}

export class OvernoteApi extends HttpApi.make("overnote")
  .add(SystemApi)
  .prefix("/api/overnote") {}
