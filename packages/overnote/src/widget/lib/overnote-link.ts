const LOGIN = "#overnote";
const SETUP = "#overnote=setup-";
const REVIEW = "#overnote=review-";
const INVITE = "#overnote=invite-";
const RESET = "#overnote=reset-";

export const isOvernoteLink = (): boolean =>
  location.hash === LOGIN ||
  [SETUP, REVIEW, INVITE, RESET].some((prefix) =>
    location.hash.startsWith(prefix),
  );

const tokenAfter = (prefix: string): string | undefined =>
  location.hash.startsWith(prefix)
    ? location.hash.slice(prefix.length)
    : undefined;

export const setupToken = () => tokenAfter(SETUP);

export const reviewToken = () => tokenAfter(REVIEW);

export const inviteToken = () => tokenAfter(INVITE);

export const resetToken = () => tokenAfter(RESET);

// Links open on the page the admin is on.
const linkTo = (prefix: string, token: string): string =>
  location.origin + location.pathname + prefix + token;

export const reviewLink = (token: string) => linkTo(REVIEW, token);

export const inviteLink = (token: string) => linkTo(INVITE, token);

export const resetLink = (token: string) => linkTo(RESET, token);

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
