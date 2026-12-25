import { Effect } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { CurrentUser } from "../../api/admin-only";
import { OvernoteApi } from "../../api/api";
import { Invites } from "../services/invites";

export const InvitesHandlers = HttpApiBuilder.group(
  OvernoteApi,
  "invites",
  Effect.fn(function* (handlers) {
    const invites = yield* Invites;

    return handlers
      .handle("list", () => invites.list)
      .handle("create", ({ payload }) =>
        CurrentUser.use(({ id }) => invites.create(id, payload)),
      )
      .handle("remove", ({ params }) => invites.remove(params.id))
      .handle("preview", ({ payload }) => invites.preview(payload.token))
      .handle("accept", ({ payload }) => invites.accept(payload));
  }),
);
