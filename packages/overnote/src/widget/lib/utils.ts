// No tailwind-merge: the widget never merges classes passed in from outside.
export { clsx as cn } from "clsx";

export const HOST_ID = "overnote-root";

// Sharp top-left corner at (3, 3), where a pointer's tip is, so aiming
// doesn't shift when the comment cursor appears.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";

// Crops the pin's 24px box to the pin plus room for its ring and shadow.
export const PIN_VIEW_BOX = "1 1 22 22";
export const PIN_SIZE = 28;
// Where the sharp corner lands in the rendered pin, rounded to whole pixels
// as cursor hotspots must be, so a placed pin covers the cursor exactly.
export const PIN_TIP = 3;
