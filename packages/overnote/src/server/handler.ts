import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "@/server/api";

const SystemHandlers = HttpApiBuilder.group(OvernoteApi, "system", (handlers) =>
  handlers.handle("health", () => Effect.succeed({ ok: true })),
);

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide(SystemHandlers),
  Layer.provide(HttpServer.layerServices),
);

export type WebHandler = (request: Request) => Promise<Response>;

// Turns the Effect API into a plain web-standard (Request) => Response
// function, so any framework adapter can serve it.
export function makeWebHandler(): WebHandler {
  const { handler } = HttpRouter.toWebHandler(ApiLive);
  return (request) => handler(request);
}
