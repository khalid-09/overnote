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
