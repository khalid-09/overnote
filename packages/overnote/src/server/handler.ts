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
import { RepliesHandlers } from "./handlers/replies";
import { ReviewerSessionHandlers } from "./handlers/reviewer-session";
import { ReviewersHandlers } from "./handlers/reviewers";
import { SessionHandlers } from "./handlers/session";
import { SetupHandlers } from "./handlers/setup";
import { SignedInLive } from "./handlers/signed-in";
import { SystemHandlers } from "./handlers/system";
import { TeamHandlers } from "./handlers/team";
import { Auth } from "./services/auth";
import { Authors } from "./services/authors";
import { Comments } from "./services/comments";
import { Invites } from "./services/invites";
import { LinkTokens } from "./services/link-tokens";
import { PasswordResets } from "./services/password-resets";
import { Replies } from "./services/replies";
import { Reviewers } from "./services/reviewers";
import { Setup } from "./services/setup";
import { Team } from "./services/team";

const ApiLive = HttpApiBuilder.layer(OvernoteApi).pipe(
  Layer.provide([
    SystemHandlers,
    CommentsHandlers,
    RepliesHandlers,
    SetupHandlers,
    InvitesHandlers,
    PasswordResetsHandlers,
    ReviewersHandlers,
    ReviewerSessionHandlers,
    SessionHandlers,
    TeamHandlers,
  ]),
  Layer.provide([AdminOnlyLive, SignedInLive]),
  Layer.provide(Authors.layer),
  Layer.provide([
    Comments.layer,
    Replies.layer,
    Setup.layer,
    Invites.layer,
    PasswordResets.layer,
    Reviewers.layer,
    Team.layer,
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
