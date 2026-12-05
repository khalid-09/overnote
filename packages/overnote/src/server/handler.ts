import { Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../api/api";
import type { PostgresAdapter } from "../core/postgres-adapter";
import { Database } from "./db/database";
import { SystemHandlers } from "./handlers/system";

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide(SystemHandlers),
  Layer.provide(HttpServer.layerServices),
);

export type WebHandler = (request: Request) => Promise<Response>;

export const makeWebHandler = (db: PostgresAdapter): WebHandler => {
  const build = () =>
    HttpRouter.toWebHandler(Layer.merge(ApiLive, Database.layer(db)));
  let app = build();

  return async (request) => {
    const current = app;
    try {
      return await current.handler(request);
    } catch (error) {
      // A failed start stays cached, so the next request gets a fresh one.
      if (app === current) {
        app = build();
        void current.dispose();
      }
      throw error;
    }
  };
};
