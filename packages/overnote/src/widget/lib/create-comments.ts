import { createStore, flush, markRaw, onSettled, refresh } from "solid-js";
import type { Comment as ServerComment, CommentId } from "../../domain/comment";
import { fromServerAnchor } from "./anchor";
import type { Comment, ReplyActions, ServerAnchor } from "../types";
import { commentsApi } from "./api/comments-api";
import { repliesApi } from "./api/replies-api";
import { onPageChange } from "./on-page-change";
import { onTabReturn } from "./on-tab-return";

const placeOnPage = ({ anchor, ...rest }: ServerComment): Comment[] => {
  // The answer can arrive after the site has moved to another page.
  if (rest.path !== location.pathname) return [];

  const resolved = fromServerAnchor(anchor);
  return [
    {
      ...rest,
      // Raw, so reads of the element and fractions aren't tracked as store state.
      anchor: resolved && markRaw(resolved),
      anchorText: anchor.text,
    },
  ];
};

const load = async (): Promise<Comment[] | undefined> => {
  try {
    const saved = await commentsApi.list(location.pathname);
    return saved.flatMap(placeOnPage);
  } catch (error) {
    // Solid stops updating the whole toolbar if this throws. Returning nothing
    // keeps the comments already there.
    console.warn("[Overnote] Failed to load comments:", error);
    return undefined;
  }
};

export const createComments = () => {
  const [comments, setComments] = createStore<Comment[]>(load, []);

  const reload = () => void refresh(comments);

  onSettled(() => onTabReturn(reload));
  onSettled(() =>
    onPageChange(() => {
      setComments(() => []);
      // Shown on its own, or the old pins would stay until the reload ends.
      flush();
      reload();
    }),
  );

  const change = (
    id: CommentId,
    changes: (comment: Comment) => Partial<Comment>,
  ) => {
    setComments((list) => {
      const comment = list.find((item) => item.id === id);
      if (comment) Object.assign(comment, changes(comment));
    });
  };

  // Each change shows the server's answer itself, so it holds even when the
  // reload after it fails.
  const edit = async (id: CommentId, body: string) => {
    const { editedAt } = await commentsApi.update(id, { body });
    change(id, () => ({ body, editedAt }));
    await refresh(comments);
  };

  const resolve = async (id: CommentId, resolved: boolean) => {
    const { resolvedAt } = resolved
      ? await commentsApi.resolve(id)
      : await commentsApi.reopen(id);
    change(id, () => ({ resolvedAt }));
    await refresh(comments);
  };

  const remove = async (id: CommentId) => {
    await commentsApi.remove(id);
    setComments((list) => list.filter((comment) => comment.id !== id));
    await refresh(comments);
  };

  const add = async (anchor: ServerAnchor, body: string) => {
    const saved = await commentsApi.add({
      path: location.pathname,
      body,
      anchor,
    });
    setComments((list) => {
      list.push(...placeOnPage(saved));
    });
    await refresh(comments);
  };

  const replies: ReplyActions = {
    add: async (to, body) => {
      const saved = await repliesApi.add({ commentId: to, body });
      change(to, (comment) => ({ replies: [...comment.replies, saved] }));
      await refresh(comments);
    },

    edit: async (to, id, body) => {
      const saved = await repliesApi.update(id, { body });
      change(to, (comment) => ({
        replies: comment.replies.map((reply) =>
          reply.id === id ? saved : reply,
        ),
      }));
      await refresh(comments);
    },

    remove: async (to, id) => {
      await repliesApi.remove(id);
      change(to, (comment) => ({
        replies: comment.replies.filter((reply) => reply.id !== id),
      }));
      await refresh(comments);
    },
  };

  return { comments, reload, add, edit, resolve, remove, replies };
};
