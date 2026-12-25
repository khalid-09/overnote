import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Setup } from "../services/setup";

export const SetupHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "setup",
  Effect.fn(function* (handlers) {
    const setup = yield* Setup;

    return handlers
      .handle("status", () =>
        setup.isOpen.pipe(
          Effect.map((open) => ({ open, development: setup.isDevelopment })),
        ),
      )
      .handle("create", ({ payload }) => setup.create(payload));
  }),
);
