import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { OvernoteApi } from "../../api/api";
import { Database } from "../db/database";

export const SystemHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "system",
  Effect.fn(function* (handlers) {
    const database = yield* Database;

    return handlers.handle("health", () =>
      database.client.pipe(Effect.as({ ok: true })),
    );
  }),
);
