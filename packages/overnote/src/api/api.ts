// Kept apart from the server so a typed client can import it without server code.
import { HttpApi } from "effect/http-api";
import { CommentsApi } from "./comments";
import { InvitesApi } from "./invites";
import { PasswordResetsApi } from "./password-resets";
import { SetupApi } from "./setup";
import { SystemApi } from "./system";

export class OvernoteApi extends HttpApi.make("overnote")
  .add(SystemApi)
  .add(CommentsApi)
  .add(SetupApi)
  .add(InvitesApi)
  .add(PasswordResetsApi)
  .prefix("/api/overnote") {}
