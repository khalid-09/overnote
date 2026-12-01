import type { Anchor } from "./anchor";

export type Comment = {
  id: string;
  anchor: Anchor;
  body: string;
  createdAt: number;
};

export const createComment = (anchor: Anchor, body: string): Comment => ({
  id: crypto.randomUUID(),
  anchor,
  body,
  createdAt: Date.now(),
});
