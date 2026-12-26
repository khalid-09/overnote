import { Effect } from "effect";
import type { CreateInvite, InviteId } from "../../../domain/invite";
import type { UserId } from "../../../domain/person";
import type { ReviewerId } from "../../../domain/reviewer";
import { ApiClient } from "./api-client";
import { runtime } from "./runtime";

export const peopleApi = {
  team: () => {
    return runtime.runPromise(ApiClient.use((client) => client.team.list()));
  },

  removeMember: (id: UserId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.team.remove({ params: { id } })).pipe(
        // Another admin was faster, so there's nothing left to do.
        Effect.catchTag("UserNotFound", () => Effect.void),
      ),
    );
  },

  /** Makes a reset link's token. Answers `null` when they were removed. */
  createReset: (userId: UserId) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.passwordResets.create({ payload: { userId } }),
      ).pipe(Effect.catchTag("UserNotFound", () => Effect.succeed(null))),
    );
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
