// Sharp top-left corner at (3, 3), where a pointer's tip is, so aiming
// doesn't shift when the comment cursor appears.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";

// Crops the pin's 24px box to the pin plus room for its ring and shadow.
export const PIN_VIEW_BOX = "1 1 22 22";
export const PIN_SIZE = 28;
// Where the sharp corner lands in the rendered pin, rounded to whole pixels
// as cursor hotspots must be, so a placed pin covers the cursor exactly.
export const PIN_TIP = 3;

export type Point = { x: number; y: number };

// Where on an element a comment points, as fractions of its box, so the pin
// keeps its spot when the element moves or resizes.
export type Anchor = { element: Element; x: number; y: number };

export const anchorAt = (event: MouseEvent): Anchor | undefined => {
  // composedPath reaches inside open shadow roots, where target stops at the host.
  const [element] = event.composedPath();
  if (!(element instanceof Element)) return undefined;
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
