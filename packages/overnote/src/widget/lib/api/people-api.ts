import { Effect } from "effect";
import type { CreateInvite, InviteId } from "../../../domain/invite";
import type { ReviewerId } from "../../../domain/reviewer";
import { ApiClient } from "./api-client";
import { runtime } from "./runtime";

/** What an admin can do. Everyone else is refused by the server. */
export const peopleApi = {
  team: () => {
    return runtime.runPromise(ApiClient.use((client) => client.team.list()));
  },

  reviewers: () => {
    return runtime.runPromise(
      ApiClient.use((client) => client.reviewers.list()),
    );
  },

  invites: () => {
    return runtime.runPromise(ApiClient.use((client) => client.invites.list()));
  },

  invite: (input: CreateInvite) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.invites.create({ payload: input })),
    );
  },

  /** Answers false when it's gone already, most likely because it was used. */
  cancelInvite: (id: InviteId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.invites.remove({ params: { id } })).pipe(
        Effect.as(true),
        Effect.catchTag("InviteNotFound", () => Effect.succeed(false)),
      ),
    );
  },

  addReviewer: (name: string) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.reviewers.create({ payload: { name } })),
    );
  },

  renameReviewer: (id: ReviewerId, name: string) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.reviewers.rename({ params: { id }, payload: { name } }),
      ),
    );
  },

  /** Ends the old link. */
  renewLink: (id: ReviewerId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.reviewers.renewLink({ params: { id } })),
    );
  },

  turnOffLink: (id: ReviewerId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.reviewers.turnOff({ params: { id } })),
    );
  },
};
