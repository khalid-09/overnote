import type { CommentId } from "../../domain/comment";
import type { Comment, ThreadGroup, Trail } from "../types";

export const threadGroup = (
  comments: readonly Comment[],
  trail: Trail | undefined,
  openId: CommentId | undefined,
  onOpen: (id: CommentId, trail: Trail) => void,
): ThreadGroup | undefined => {
  if (!trail || !openId) return undefined;
  const ids = trail.ids.filter((id) =>
    comments.some((comment) => comment.id === id),
  );
  const index = ids.indexOf(openId);
  if (index === -1) return undefined;
  return {
    position: index + 1,
    total: ids.length,
    onBack: () => trail.onBack(openId),
    onStep: (by) => {
      const next = ids[index + by];
      if (next) onOpen(next, trail);
    },
  };
};
