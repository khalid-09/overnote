"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Shows each item once on screen, then the first again, until one is picked. */
export const useTour = <T>(items: readonly [T, ...T[]], stepMs = 1600) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [moves, setMoves] = useState(0);
  const [picked, setPicked] = useState<T>();

  const current = picked ?? items[moves % items.length] ?? items[0];
  const over = picked !== undefined || moves >= items.length;

  useEffect(() => {
    if (!inView || reduced || over) return undefined;
    const timer = setTimeout(() => setMoves(moves + 1), stepMs);
    return () => clearTimeout(timer);
  }, [inView, reduced, over, moves, stepMs]);

  return {
    ref,
    current,
    picked: picked !== undefined,
    pick: setPicked,
    stop: () => setPicked(current),
  };
};
