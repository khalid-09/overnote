// Kept apart from the server so a typed client can import it without server code.
import { HttpApi } from "effect/http-api";
import { CommentsApi } from "./comments";
import { InvitesApi } from "./invites";
import { PasswordResetsApi } from "./password-resets";
import { RepliesApi } from "./replies";
import { ReviewerSessionApi } from "./reviewer-session";
import { ReviewersApi } from "./reviewers";
import { SessionApi } from "./session";
import { SetupApi } from "./setup";
import { SystemApi } from "./system";
import { TeamApi } from "./team";

export class OvernoteApi extends HttpApi.make("overnote")
  .add(SystemApi)
  .add(CommentsApi)
  .add(RepliesApi)
  .add(SetupApi)
  .add(InvitesApi)
  .add(PasswordResetsApi)
  .add(ReviewersApi)
  .add(ReviewerSessionApi)
  .add(SessionApi)
  .add(TeamApi)
  .prefix("/api/overnote") {}
