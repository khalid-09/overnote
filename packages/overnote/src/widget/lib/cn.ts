// clsx without tailwind-merge: the widget never merges classes passed in from
// outside, so conflicts can only come from our own code, and the
// better-tailwindcss/no-conflicting-classes lint rule catches those.
export { clsx as cn } from "clsx";
