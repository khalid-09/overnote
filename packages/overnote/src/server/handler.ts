import { Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../api/api";
import type { OvernoteOptions } from "../core/create-overnote";
import { Database } from "./db/database";
import { ErrorReporterLive } from "./error-reporter";
import { AuthRoutes } from "./handlers/auth";
import { CommentsHandlers } from "./handlers/comments";
import { SystemHandlers } from "./handlers/system";
import { Auth } from "./services/auth";
import { Comments } from "./services/comments";

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide(SystemHandlers),
  Layer.provide(CommentsHandlers),
  Layer.provide(Comments.layer),
  Layer.provide(HttpServer.layerServices),
);

type ServerOptions = Pick<OvernoteOptions, "db" | "secret">;

export type WebHandler = (request: Request) => Promise<Response>;

export const makeWebHandler = ({ db, secret }: ServerOptions): WebHandler => {
  const { handler } = HttpRouter.toWebHandler(
    Layer.mergeAll(ApiLive, AuthRoutes, ErrorReporterLive).pipe(
      Layer.provide(Auth.layer(secret)),
      Layer.provide(Database.layer(db)),
    ),
    // Quiet in the host app: only failures are logged.
    { disableLogger: true },
  );
  return (request) => handler(request);
};
