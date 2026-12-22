/** Runs the callback each time the user comes back to this tab. */
export const onTabReturn = (callback: () => void): (() => void) => {
  const handle = () => {
    if (document.visibilityState === "visible") callback();
  };

  document.addEventListener("visibilitychange", handle);
  return () => document.removeEventListener("visibilitychange", handle);
};
