// Kept apart from the server so a typed client can import it without server code.
import { HttpApi } from "effect/http-api";
import { CommentsApi } from "./comments";
import { SystemApi } from "./system";

export class OvernoteApi extends HttpApi.make("overnote")
  .add(SystemApi)
  .add(CommentsApi)
  .prefix("/api/overnote") {}
