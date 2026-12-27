"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { useState } from "react";
import { EASE_OUT } from "@/lib/motion";

type TocPillTitleProps = {
  current: number;
  children: React.ReactNode;
};

const variants: Variants = {
  enter: (shift: number) => ({ y: shift, opacity: 0, filter: "blur(2px)" }),
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: (shift: number) => ({ y: -shift, opacity: 0, filter: "blur(2px)" }),
};

function TocPillTitle({ current, children }: TocPillTitleProps) {
  const reduced = useReducedMotion();
  const [last, setLast] = useState({ current, direction: 1 });

  if (last.current !== current) {
    setLast({ current, direction: current > last.current ? 1 : -1 });
  }

  const shift = reduced ? 0 : last.direction * 14;

  return (
    <span className="relative block h-5 min-w-0 flex-1">
      <AnimatePresence initial={false} custom={shift}>
        <motion.span
          key={current}
          custom={shift}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="absolute inset-0 truncate"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default TocPillTitle;
