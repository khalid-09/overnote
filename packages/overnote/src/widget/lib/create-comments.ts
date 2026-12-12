import { createStore, markRaw, refresh } from "solid-js";
import type { CommentId } from "../../domain/comment";
import { fromServerAnchor, toServerAnchor } from "./anchor";
import type { Anchor, Comment } from "../types";
import { commentsApi } from "./api/comments-api";

const load = async (): Promise<Comment[]> => {
  const saved = await commentsApi.list(location.pathname);
  // Comments whose element is gone are left out until the orphan list exists.
  return saved.flatMap(({ anchor, ...rest }) => {
    const resolved = fromServerAnchor(anchor);
    // Raw, so reads of the element and fractions aren't tracked as store state.
    return resolved ? [{ ...rest, anchor: markRaw(resolved) }] : [];
  });
};

/** The page's comments, kept in step with the server. */
export const createComments = () => {
  const [comments] = createStore(load, []);

  const edit = async (id: CommentId, body: string) => {
    await commentsApi.update(id, { body });
    await refresh(comments);
  };

  const remove = async (id: CommentId) => {
    await commentsApi.remove(id);
    await refresh(comments);
  };

  const add = async (anchor: Anchor, body: string) => {
    const saved = toServerAnchor(anchor);
    if (!saved) return;
    await commentsApi.add({ path: location.pathname, body, anchor: saved });
    await refresh(comments);
  };

  return { comments, add, edit, remove };
};
