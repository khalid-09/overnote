"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useState } from "react";
import Demo from "@/components/docs/demos/demo";
import DemoChoice from "@/components/docs/demos/demo-choice";
import DemoPin from "@/components/docs/demos/demo-pin";
import { SETTLE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const CHANGES = ["Original", "Moved", "Reworded", "Removed"] as const;

type Change = (typeof CHANGES)[number];

const captions: Record<Change, string> = {
  Original: "A comment was left on Start free. Change the page and see.",
  Moved: "The pin belongs to the button, so it moves with it.",
  Reworded: "The old text is still part of the new one, so the pin stays.",
  Removed: "There’s nothing to pin it to. The comment is still in the inbox.",
};

function PinDemo() {
  const [change, setChange] = useState<Change>("Original");
  const moved = change === "Moved";

  return (
    <Demo
      label="What happens to a pin when the page changes"
      caption={captions[change]}
      controls={
        <DemoChoice
          label="Change the page"
          options={CHANGES}
          value={change}
          onChange={setChange}
        />
      }
      className="flex h-72 items-center justify-center"
    >
      <MotionConfig transition={SETTLE}>
        <div
          className={cn(
            "flex items-center gap-2.5 text-sm font-medium",
            moved && "flex-col-reverse",
          )}
        >
          {["Features", "Pricing"].map((name) => (
            <motion.span
              key={name}
              layout
              style={{ borderRadius: 20 }}
              className="border bg-background px-4 py-2"
            >
              <motion.span layout="position" className="block">
                {name}
              </motion.span>
            </motion.span>
          ))}
          <AnimatePresence mode="popLayout">
            {change !== "Removed" && (
              <motion.span
                key="target"
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                style={{ borderRadius: 20 }}
                className="relative bg-foreground px-4 py-2 text-background"
              >
                <motion.span
                  layout="position"
                  className="block whitespace-nowrap"
                >
                  {change === "Reworded" ? "Start free today" : "Start free"}
                </motion.span>
                <motion.span
                  layout="position"
                  className="absolute top-6 -right-4"
                >
                  <DemoPin active />
                </motion.span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </Demo>
  );
}

export default PinDemo;
