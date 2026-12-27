"use client";

import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

export type Spot = { x: number; y: number };

type DemoCardProps = {
  label: string;
  spot: Spot;
  children: React.ReactNode;
};

function DemoCard({ label, spot, children }: DemoCardProps) {
  const below = spot.y < 0.45;

  return (
    <motion.div
      role="group"
      aria-label={label}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
      transition={{ duration: 0.15, ease: EASE_OUT }}
      style={{
        left: `clamp(0.5rem, ${spot.x * 100}%, 100% - 17.5rem)`,
        ...(below
          ? { top: `calc(${spot.y * 100}% + 2.25rem)` }
          : { bottom: `calc(${(1 - spot.y) * 100}% + 0.5rem)` }),
        transformOrigin: below ? "top left" : "bottom left",
      }}
      className="absolute z-10 w-68 rounded-3xl bg-neutral-900 text-[13px]/5 text-white shadow-2xl inset-ring inset-ring-white/10"
    >
      {children}
    </motion.div>
  );
}

export default DemoCard;
