import { Context, Effect, Layer } from "effect";
import { HttpApiClient } from "effect/http-api";
import { OvernoteApi } from "../../../api/api";

// Read when the layer first builds, in the browser, never while the host
// renders on the server.
const make = Effect.suspend(() =>
  HttpApiClient.make(OvernoteApi, { baseUrl: location.origin }),
);

/** The typed client for the Overnote API, derived from its definition. */
export class ApiClient extends Context.Service<
  ApiClient,
  Effect.Success<typeof make>
>()("overnote/widget/ApiClient") {
  static readonly layer = Layer.effect(ApiClient, make);
}
