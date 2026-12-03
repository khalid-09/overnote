import type { Anchor } from "./anchor";

export type Comment = {
  id: string;
  anchor: Anchor;
  body: string;
  createdAt: number;
  editedAt?: number;
};

export const createComment = (anchor: Anchor, body: string): Comment => ({
  id: crypto.randomUUID(),
  anchor,
  body,
  createdAt: Date.now(),
});

export const editComment = (comment: Comment, body: string): Comment =>
  body === comment.body ? comment : { ...comment, body, editedAt: Date.now() };
