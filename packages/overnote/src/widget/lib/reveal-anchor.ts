import type { Anchor } from "../types";
import { anchorPoint, PIN_SIZE } from "./comment";

const isOnScreen = (anchor: Anchor): boolean => {
  const point = anchorPoint(anchor);
  return (
    point !== undefined &&
    point.x >= 0 &&
    point.x <= innerWidth - PIN_SIZE &&
    point.y >= 0 &&
    point.y <= innerHeight - PIN_SIZE
  );
};

/** Scrolls to where a comment was left, unless it's already in view. */
export const revealAnchor = (anchor: Anchor) => {
  if (isOnScreen(anchor)) return;
  // Also scrolls any scrolling box the element is in.
  anchor.element.scrollIntoView({
    block: "center",
    inline: "nearest",
    behavior: "instant",
  });
  // A tall element's middle can be far from the spot itself.
  const point = anchorPoint(anchor);
  if (point && !isOnScreen(anchor)) {
    scrollBy({ top: point.y - innerHeight / 2, behavior: "instant" });
  }
};
