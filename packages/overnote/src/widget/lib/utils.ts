// No tailwind-merge: the widget never merges classes passed in from outside.
export { clsx as cn } from "clsx";

export const HOST_ID = "overnote-root";

/** The pill buttons at the foot of a card. */
export const CARD_BUTTON =
  "h-7 cursor-pointer rounded-full text-xs transition-[background-color,scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus enabled:active:scale-95";

export const CARD_CANCEL_BUTTON =
  "border border-white/14 px-3 font-medium text-white/72 hover:bg-white/8";

/** Keeps focus in the card as the control that has it goes away. */
export const focusCard = (from: Element): void =>
  from.closest<HTMLElement>('[data-slot="popover-content"]')?.focus();

/** The dark floating card that opens beside a pin. */
export const PANEL_CLASS =
  "origin-(--transform-origin) cursor-default rounded-3xl border border-white/10 bg-[#171717] font-sans text-white/92 shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:scale-100";

// Sharp top-left corner at (3, 3), where a pointer's tip is, so aiming
// doesn't shift when the comment cursor appears.
export const COMMENT_PIN_PATH = "M3 3h9a9 9 0 1 1-9 9Z";

// Crops the pin's 24px box to the pin plus room for its ring and shadow.
export const PIN_VIEW_BOX = "1 1 22 22";
export const PIN_SIZE = 28;
// Where the sharp corner lands in the rendered pin, rounded to whole pixels
// as cursor hotspots must be, so a placed pin covers the cursor exactly.
export const PIN_TIP = 3;
