import type {
  CreateReply,
  ReplyId,
  UpdateReply,
} from "../../../domain/comment";
import { ApiClient } from "./api-client";
import { runtime } from "./runtime";

export const repliesApi = {
  add: (reply: CreateReply) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.replies.create({ payload: reply })),
    );
  },

  update: (id: ReplyId, reply: UpdateReply) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.replies.update({ params: { id }, payload: reply }),
      ),
    );
  },

  remove: (id: ReplyId) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.replies.remove({ params: { id } })),
    );
  },
};
