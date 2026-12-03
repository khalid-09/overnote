import { HOST_ID } from "./utils";

export const PRESS_EVENTS = [
  "pointerdown",
  "pointerup",
  "mousedown",
  "mouseup",
  "click",
  "dblclick",
] as const;

const isInsideOvernote = (event: Event): boolean =>
  event.target instanceof Element &&
  event.target.closest(`#${HOST_ID}`) !== null;

// Listening on window in the capture phase runs before any of the page's own
// handlers, so links, buttons and drags stay inert while commenting.
export const capturePageClicks = (
  onClick: (event: MouseEvent) => void,
): (() => void) => {
  const handle = (event: Event) => {
    if (isInsideOvernote(event)) return;
    // Keyboard and assistive-tech clicks have no point to pin, so they work as usual.
    if (
      event.type === "click" &&
      event instanceof MouseEvent &&
      event.detail === 0
    ) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    if (event.type === "click" && event instanceof MouseEvent) onClick(event);
  };

  for (const type of PRESS_EVENTS) window.addEventListener(type, handle, true);

  return () => {
    for (const type of PRESS_EVENTS)
      window.removeEventListener(type, handle, true);
  };
};
