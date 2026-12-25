import { HttpApiEndpoint, HttpApiGroup } from "effect/http-api";
import { Session } from "../domain/session";

export class SessionApi extends HttpApiGroup.make("session")
  // Answers strangers with 200: a 401 would show as an error in the console of
  // everyone who visits the site.
  .add(HttpApiEndpoint.get("current", "/", { success: Session }))
  .prefix("/session") {}
