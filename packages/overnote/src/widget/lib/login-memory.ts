const TEAM = "overnote-logged-in";
const REVIEWER = "overnote-reviewer";

// Storage can be blocked. A link still opens Overnote then.
const attempt = <A>(action: () => A): A | undefined => {
  try {
    return action();
  } catch {
    return undefined;
  }
};

const has = (key: string): boolean =>
  attempt(() => localStorage.getItem(key) !== null) ?? false;

/** Remembers that this browser belongs to the team, to show it a login later. */
export const rememberLogin = () => {
  attempt(() => localStorage.setItem(TEAM, "true"));
};

export const hasLoggedIn = (): boolean => has(TEAM);

/** Remembers a reviewer's browser, because scripts can't read their cookie. */
export const rememberReviewer = () => {
  attempt(() => localStorage.setItem(REVIEWER, "true"));
};

export const forgetReviewer = () => {
  attempt(() => localStorage.removeItem(REVIEWER));
};

/** Whether someone has used Overnote in this browser. */
export const isKnownBrowser = (): boolean => has(TEAM) || has(REVIEWER);
