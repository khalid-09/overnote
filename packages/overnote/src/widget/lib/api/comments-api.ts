import type {
  CommentId,
  CreateComment,
  UpdateComment,
} from "../../../domain/comment";
import { ApiClient } from "./api-client";
import { runtime } from "./runtime";

export const commentsApi = {
  list: (path: string) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.comments.list({ query: { path } })),
    );
  },

  add: (comment: CreateComment) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.comments.create({ payload: comment })),
    );
  },

  update: (id: CommentId, comment: UpdateComment) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.comments.update({ params: { id }, payload: comment }),
      ),
    );
  },

  remove: (id: CommentId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.comments.remove({ params: { id } })),
    );
  },
};
