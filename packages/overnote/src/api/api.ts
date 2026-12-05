// Kept apart from the server so a typed client can import it without server code.
import { HttpApi } from "effect/http-api";
import { SystemApi } from "./system";

export class OvernoteApi extends HttpApi.make("overnote")
  .add(SystemApi)
  .prefix("/api/overnote") {}
