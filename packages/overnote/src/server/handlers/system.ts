import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";

export const SystemHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "system",
  (handlers) => handlers.handle("health", () => Effect.succeed({ ok: true })),
);
