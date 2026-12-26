import type { CommentId } from "../../domain/comment";
import type { Comment, ThreadGroup } from "../types";

export const threadGroup = (
  comments: readonly Comment[],
  openId: CommentId | undefined,
  onBack: () => void,
  onOpen: (id: CommentId) => void,
): ThreadGroup | undefined => {
  const index = comments.findIndex(({ id }) => id === openId);
  if (index === -1) return undefined;
  return {
    position: index + 1,
    total: comments.length,
    onBack,
    onStep: (by) => {
      const next = comments[index + by];
      if (next) onOpen(next.id);
    },
  };
};
