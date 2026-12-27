"use client";

import { motion, type TargetAndTransition } from "motion/react";
import { SETTLE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const HIDDEN: TargetAndTransition = { opacity: 0, scale: 0.75 };

type DemoPinProps = {
  active?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

function DemoPin({ active = false, className, style }: DemoPinProps) {
  return (
    <motion.span
      aria-hidden="true"
      initial={HIDDEN}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ ...HIDDEN, transition: { duration: 0.12 } }}
      transition={SETTLE}
      style={style}
      className={cn(
        "block size-7 origin-top-left rounded-full rounded-tl-xs border-2 border-white shadow-sm",
        active ? "bg-brand" : "bg-neutral-950",
        className,
      )}
    />
  );
}

export default DemoPin;
