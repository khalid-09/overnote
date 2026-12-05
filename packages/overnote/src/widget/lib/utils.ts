import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DAY, HOST_ID, HOUR, MINUTE } from "./constants";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** The pill buttons at the foot of a card. */
export const CARD_BUTTON =
  "h-7 cursor-pointer rounded-full text-xs transition-[background-color,scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-95";

export const CARD_CANCEL_BUTTON =
  "border border-white/14 px-3 font-medium text-white/72 hover:bg-white/8";

/** The dark floating card that opens beside a pin. */
export const PANEL_CLASS =
  "origin-(--transform-origin) cursor-default rounded-3xl border border-white/10 bg-[#171717] font-sans text-white/92 shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:scale-100";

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

export const isInsideOvernote = (event: Event) => {
  return (
    event.target instanceof Element &&
    event.target.closest(`#${HOST_ID}`) !== null
  );
};
