/**
 * Runs the callback each time the site moves to another page without a full
 * load, whichever router it uses.
 */
export const onPageChange = (callback: () => void): (() => void) => {
  // Missing before Safari 26.2 and Firefox 147, where returning to the tab
  // catches up instead.
  if (!("navigation" in window)) return () => {};

  let path = location.pathname;
  const handle = () => {
    // It also fires for query, hash and state changes on the same page.
    if (location.pathname === path) return;
    path = location.pathname;
    callback();
  };

  navigation.addEventListener("currententrychange", handle);
  return () => navigation.removeEventListener("currententrychange", handle);
};
