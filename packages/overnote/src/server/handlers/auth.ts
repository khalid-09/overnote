import { Effect, Layer } from "effect";
import { HttpEffect, HttpRouter } from "effect/http";
import { Auth } from "../services/auth";

// Only these are open. Better Auth has many more routes, such as sign-up and
// changing an email, that Overnote doesn't use.
export const AuthRoutes = Layer.unwrap(
  Effect.gen(function* () {
    const auth = yield* Auth;
    const handler = HttpEffect.fromWebHandler(auth.handler);

    return HttpRouter.addAll([
      HttpRouter.route("POST", "/api/overnote/auth/sign-in/email", handler),
      HttpRouter.route("POST", "/api/overnote/auth/sign-out", handler),
      HttpRouter.route("GET", "/api/overnote/auth/get-session", handler),
    ]);
  }),
);
