import { Effect, Layer, Option } from "effect";
import { HttpServerRequest } from "effect/http";
import { AdminOnly, CurrentUser } from "../../api/admin-only";
import { Forbidden, Unauthorized } from "../../domain/people-errors";
import { Auth } from "../services/auth";

export const AdminOnlyLive = Layer.effect(
  AdminOnly,
  Effect.gen(function* () {
    const auth = yield* Auth;

    return AdminOnly.of(
      Effect.fn("AdminOnly")(function* (httpEffect) {
        const request = yield* HttpServerRequest.HttpServerRequest;
        const user = yield* auth.currentUser(new Headers(request.headers));

        if (Option.isNone(user)) return yield* new Unauthorized();
        if (user.value.role !== "admin") return yield* new Forbidden();

        return yield* Effect.provideService(
          httpEffect,
          CurrentUser,
          user.value,
        );
      }),
    );
  }),
);
