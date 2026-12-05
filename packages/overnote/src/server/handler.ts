import { Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../api/api";
import type { PostgresAdapter } from "../core/postgres-adapter";
import { Database } from "./db/database";
import { ErrorReporterLive } from "./error-reporter";
import { SystemHandlers } from "./handlers/system";

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide(SystemHandlers),
  Layer.provide(HttpServer.layerServices),
);

export type WebHandler = (request: Request) => Promise<Response>;

export const makeWebHandler = (db: PostgresAdapter): WebHandler => {
  const { handler } = HttpRouter.toWebHandler(
    Layer.merge(ApiLive, ErrorReporterLive).pipe(
      Layer.provide(Database.layer(db)),
    ),
    // Quiet in the host app: only failures are logged.
    { disableLogger: true },
  );
  return (request) => handler(request);
};
