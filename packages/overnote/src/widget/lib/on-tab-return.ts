export const onTabReturn = (callback: () => void): (() => void) => {
  const handle = () => {
    if (document.visibilityState === "visible") callback();
  };

  document.addEventListener("visibilitychange", handle);
  return () => document.removeEventListener("visibilitychange", handle);
};
