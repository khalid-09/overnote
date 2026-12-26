import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { CurrentUser } from "../../api/admin-only";
import { OvernoteApi } from "../../api/api";
import { Team } from "../services/team";

export const TeamHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "team",
  Effect.fn(function* (handlers) {
    const team = yield* Team;

    return handlers
      .handle("list", () => team.list)
      .handle("remove", ({ params }) =>
        CurrentUser.use((you) => team.remove(you.id, params.id)),
      );
  }),
);
