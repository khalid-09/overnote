import { Layer } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../api/api";
import type { OvernoteOptions } from "../core/create-overnote";
import { Database } from "./db/database";
import { ErrorReporterLive } from "./error-reporter";
import { AdminOnlyLive } from "./handlers/admin-only";
import { AuthRoutes } from "./handlers/auth";
import { CommentsHandlers } from "./handlers/comments";
import { InvitesHandlers } from "./handlers/invites";
import { PasswordResetsHandlers } from "./handlers/password-resets";
import { ReviewerSessionHandlers } from "./handlers/reviewer-session";
import { ReviewersHandlers } from "./handlers/reviewers";
import { SetupHandlers } from "./handlers/setup";
import { SystemHandlers } from "./handlers/system";
import { Auth } from "./services/auth";
import { Comments } from "./services/comments";
import { Invites } from "./services/invites";
import { LinkTokens } from "./services/link-tokens";
import { PasswordResets } from "./services/password-resets";
import { Reviewers } from "./services/reviewers";
import { Setup } from "./services/setup";

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide([
    SystemHandlers,
    CommentsHandlers,
    SetupHandlers,
    InvitesHandlers,
    PasswordResetsHandlers,
    ReviewersHandlers,
    ReviewerSessionHandlers,
  ]),
  Layer.provide(AdminOnlyLive),
  Layer.provide([
    Comments.layer,
    Setup.layer,
    Invites.layer,
    PasswordResets.layer,
    Reviewers.layer,
  ]),
  Layer.provide(HttpServer.layerServices),
);

type ServerOptions = Pick<OvernoteOptions, "db" | "secret">;

export type WebHandler = (request: Request) => Promise<Response>;

export const makeWebHandler = ({ db, secret }: ServerOptions): WebHandler => {
  const { handler } = HttpRouter.toWebHandler(
    Layer.mergeAll(ApiLive, AuthRoutes, ErrorReporterLive).pipe(
      Layer.provide([Auth.layer(secret), LinkTokens.layer(secret)]),
      Layer.provide(Database.layer(db)),
    ),
    // Quiet in the host app: only failures are logged.
    { disableLogger: true },
  );
  return (request) => handler(request);
};
