"use client";

import { useSyncExternalStore } from "react";

const KEY = "package-manager";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

const setPackageManager = (name: string) => {
  localStorage.setItem(KEY, name);
  for (const listener of listeners) listener();
};

/** The package manager picked in any code block, remembered for next time. */
export const usePackageManager = () => {
  const name = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) ?? "npm",
    () => "npm",
  );
  return [name, setPackageManager] as const;
};
