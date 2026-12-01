// No tailwind-merge: the widget never merges classes passed in from outside.
export { clsx as cn } from "clsx";

// Sharp top-left corner at (3, 3), where a pointer's tip is, so aiming
// doesn't shift when the comment cursor appears.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";
