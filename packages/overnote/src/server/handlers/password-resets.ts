import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { PasswordResets } from "../services/password-resets";

export const PasswordResetsHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "passwordResets",
  Effect.fn(function* (handlers) {
    const resets = yield* PasswordResets;

    return handlers
      .handle("create", ({ payload }) => resets.create(payload.userId))
      .handle("preview", ({ payload }) => resets.preview(payload.token))
      .handle("use", ({ payload }) => resets.use(payload));
  }),
);
