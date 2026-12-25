const KEY = "overnote-logged-in";

/** Remembers that this browser belongs to the team, to show it a login later. */
export const rememberLogin = () => {
  try {
    localStorage.setItem(KEY, "true");
  } catch {
    // Storage can be blocked. The link still opens the login.
  }
};

export const hasLoggedIn = (): boolean => {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
};
