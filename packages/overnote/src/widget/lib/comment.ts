import { isAdmin, isOnTeam, type Author } from "../../domain/author";
import type { CommentAuthor } from "../../domain/comment";
import type { Anchor, Comment, PinnedComment } from "../types";

// Sharp top-left corner at (3, 3), where a pointer's tip is, so aiming
// doesn't shift when the comment cursor appears.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";

export const PIN_VIEW_BOX = "1 1 22 22";
export const PIN_SIZE = 28;
// Where the sharp corner lands in the rendered pin, rounded to whole pixels
// as cursor hotspots must be, so a placed pin covers the cursor exactly.
export const PIN_TIP = 3;

export type Point = { x: number; y: number };

// Client coordinates are physical, so this stays left/top in RTL.
export const pinPosition = (at: Point) => ({
  left: "0",
  top: "0",
  translate: `${at.x - PIN_TIP}px ${at.y - PIN_TIP}px`,
});

// Selectors can't reach into a shadow root, and one made in there can match
// another element on the page.
const outsideShadowRoots = (element: Element): Element => {
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? outsideShadowRoots(root.host) : element;
};

export const anchorAt = (event: MouseEvent): Anchor | undefined => {
  if (!(event.target instanceof Element)) return undefined;
  const element = outsideShadowRoots(event.target);
  const box = element.getBoundingClientRect();
  return {
    element,
    x: box.width ? (event.clientX - box.left) / box.width : 0,
    y: box.height ? (event.clientY - box.top) / box.height : 0,
  };
};

export const anchorPoint = ({ element, x, y }: Anchor): Point | undefined => {
  if (!element.isConnected || !element.checkVisibility()) return undefined;
  const box = element.getBoundingClientRect();
  return { x: box.left + x * box.width, y: box.top + y * box.height };
};

export const isPinned = (comment: Comment): comment is PinnedComment =>
  comment.anchor !== undefined;

/** Pinned, and not inside something hidden, like a closed menu. */
export const hasPin = (comment: Comment): comment is PinnedComment =>
  comment.anchor !== undefined && anchorPoint(comment.anchor) !== undefined;

/** A comment or a reply. */
type Written = { author: CommentAuthor | null };

export const authorName = ({ author }: Written): string =>
  author?.name ?? "Unknown";

// The server decides. These only keep out buttons that would fail.
export const canEdit = (you: Author, { author }: Written): boolean =>
  author?.id === you.id;

export const canDelete = (you: Author, written: Written): boolean =>
  isAdmin(you) || canEdit(you, written);

export const canResolve = (you: Author, comment: Comment): boolean =>
  isOnTeam(you) || canEdit(you, comment);

export const replyCount = ({ replies }: Comment): string =>
  replies.length === 1 ? "1 reply" : `${replies.length} replies`;

type Box = { x: number; y: number; width: number; height: number };

// The pin's box, for lining things up with it. It keeps the last box while the
// anchor is hidden instead of jumping to the corner.
export const pinBox = (
  anchor: () => Anchor | undefined,
): { getBoundingClientRect: () => Box } => {
  let box: Box = { x: 0, y: 0, width: PIN_SIZE, height: PIN_SIZE };
  return {
    getBoundingClientRect: () => {
      const current = anchor();
      const point = current && anchorPoint(current);
      if (point) {
        box = {
          x: point.x - PIN_TIP,
          y: point.y - PIN_TIP,
          width: PIN_SIZE,
          height: PIN_SIZE,
        };
      }
      return box;
    },
  };
};
