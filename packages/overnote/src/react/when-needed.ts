import { isKnownBrowser } from "../widget/lib/login-memory";
import { isOvernoteLink, onOvernoteLink } from "../widget/lib/overnote-link";

/**
 * Runs the callback once this browser has a use for the toolbar: right away if
 * it has used Overnote before, or else when an Overnote link is opened.
 */
export const whenNeeded = (callback: () => void): (() => void) => {
  if (isKnownBrowser() || isOvernoteLink()) {
    callback();
    return () => {};
  }

  const stop = onOvernoteLink(() => {
    stop();
    callback();
  });
  return stop;
};
