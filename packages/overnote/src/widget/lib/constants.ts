/** The id of the element on the host page that holds the whole toolbar. */
export const HOST_ID = "overnote-root";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const PRESS_EVENTS = [
  "pointerdown",
  "pointerup",
  "mousedown",
  "mouseup",
  "click",
  "dblclick",
] as const;

// Grows from the tip, so the pin keeps pointing at the same spot.
export const PIN_BUTTON_CLASS =
  "group fixed z-2147483646 block size-7 origin-[2.5px_2.5px] cursor-pointer outline-hidden transition-[scale] duration-150 ease-out hover:scale-108 motion-reduce:transition-none";
