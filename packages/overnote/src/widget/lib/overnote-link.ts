const LOGIN = "#overnote";
const SETUP = "#overnote=setup-";

/** Whether the address asks to log in or set up, like `yoursite.com/#overnote`. */
export const isOvernoteLink = (): boolean =>
  location.hash === LOGIN || location.hash.startsWith(SETUP);

/** The secret in a setup link, `#overnote=setup-<token>`. */
export const setupToken = (): string | undefined =>
  location.hash.startsWith(SETUP)
    ? location.hash.slice(SETUP.length)
    : undefined;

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
