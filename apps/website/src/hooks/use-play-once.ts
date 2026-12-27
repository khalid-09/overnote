"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Counts up one step after each delay, once the element is on screen. */
export const usePlayOnce = (delays: readonly number[]) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || step >= delays.length) return undefined;
    const timer = setTimeout(
      () => setStep(step + 1),
      reduced ? 0 : delays[step],
    );
    return () => clearTimeout(timer);
  }, [inView, reduced, step, delays]);

  return { ref, step };
};
