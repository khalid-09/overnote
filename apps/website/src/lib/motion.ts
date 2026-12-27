import type { Transition } from "motion/react";

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const SETTLE: Transition = { type: "spring", duration: 0.45, bounce: 0 };
