"use client";

import { useEffect, useState } from "react";

/** Whether something was just copied. Goes back to `false` by itself. */
export const useCopied = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return [copied, setCopied] as const;
};
