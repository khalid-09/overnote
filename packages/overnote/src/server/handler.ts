import { Effect, Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "./api";

const SystemHandlers = HttpApiBuilder.group(OvernoteApi, "system", (handlers) =>
  handlers.handle("health", () => Effect.succeed({ ok: true })),
);

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide(SystemHandlers),
  Layer.provide(HttpServer.layerServices),
);

export type WebHandler = (request: Request) => Promise<Response>;

export const makeWebHandler = (): WebHandler => {
  const { handler } = HttpRouter.toWebHandler(ApiLive);
  return (request) => handler(request);
};
