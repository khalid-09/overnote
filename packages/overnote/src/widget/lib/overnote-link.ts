const LOGIN = "#overnote";
const SETUP = "#overnote=setup-";
const REVIEW = "#overnote=review-";

/** Whether the address is one of Overnote's links, like `yoursite.com/#overnote`. */
export const isOvernoteLink = (): boolean =>
  location.hash === LOGIN ||
  [SETUP, REVIEW].some((prefix) => location.hash.startsWith(prefix));

const tokenAfter = (prefix: string): string | undefined =>
  location.hash.startsWith(prefix)
    ? location.hash.slice(prefix.length)
    : undefined;

/** The secret in a setup link, `#overnote=setup-<token>`. */
export const setupToken = () => tokenAfter(SETUP);

/** The secret in a reviewer's own link, `#overnote=review-<token>`. */
export const reviewToken = () => tokenAfter(REVIEW);

/** The link to send a reviewer. It opens on the page the admin is on. */
export const reviewLink = (token: string): string =>
  location.origin + location.pathname + REVIEW + token;

/** Takes the link out of the address, so its secret isn't copied or shared. */
export const clearOvernoteLink = () => {
  if (!isOvernoteLink()) return;
  history.replaceState(history.state, "", location.pathname + location.search);
};

/** Runs the callback when a link is opened on a page that's already loaded. */
export const onOvernoteLink = (callback: () => void): (() => void) => {
  const handle = () => {
    if (isOvernoteLink()) callback();
  };

  window.addEventListener("hashchange", handle);
  return () => window.removeEventListener("hashchange", handle);
};
