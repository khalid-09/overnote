import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DAY, HOST_ID, HOUR, MINUTE } from "./constants";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Keeps focus in the card as the control that has it goes away. */
export const focusCard = (from: Element) => {
  return from.closest<HTMLElement>('[data-slot="popover-content"]')?.focus();
};

export const timeAgo = (at: number, now = Date.now()) => {
  const passed = now - at;
  if (passed < MINUTE) return "Just now";
  if (passed < HOUR) return `${Math.floor(passed / MINUTE)}m ago`;
  if (passed < DAY) return `${Math.floor(passed / HOUR)}h ago`;
  return `${Math.floor(passed / DAY)}d ago`;
};

/** The days until a time, counting the last one, or 0 once it has passed. */
export const daysLeft = (until: number, now = Date.now()) =>
  Math.max(0, Math.ceil((until - now) / DAY));

export const isInsideOvernote = (event: Event) => {
  return (
    event.target instanceof Element &&
    event.target.closest(`#${HOST_ID}`) !== null
  );
};
