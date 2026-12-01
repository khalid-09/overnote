// clsx without tailwind-merge: the widget never merges classes passed in from
// outside, so conflicts can only come from our own code, and the
// better-tailwindcss/no-conflicting-classes lint rule catches those.
export { clsx as cn } from "clsx";

// The comment pin: a circle with one sharp corner at the top-left, the
// shape Figma and Liveblocks use for comments. The Comment button draws it
// as an outline and the comment cursor fills it, so the two match.
// The sharp corner sits where a pointer's tip normally is, at (3, 3) in
// this 24px box, so aiming doesn't shift when comment mode turns on.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";
