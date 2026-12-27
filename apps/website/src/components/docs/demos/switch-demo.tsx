"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Demo from "@/components/docs/demos/demo";
import DemoChoice from "@/components/docs/demos/demo-choice";
import DemoToolbar from "@/components/docs/demos/demo-toolbar";
import { SETTLE } from "@/lib/motion";

const PLACES = ["Development", "Vercel preview", "Live site"] as const;
const SETTINGS = ["Not set", "true", "false"] as const;

function SwitchDemo() {
  const [place, setPlace] = useState<(typeof PLACES)[number]>("Live site");
  const [enabled, setEnabled] = useState<(typeof SETTINGS)[number]>("Not set");
  const isOn =
    enabled === "Not set" ? place !== "Live site" : enabled === "true";

  return (
    <Demo
      label="Where Overnote is on"
      caption={
        isOn
          ? "On. The toolbar loads for people you’ve let in, and the API answers."
          : "Off. No toolbar, no code for visitors to download, and the API answers 404."
      }
      controls={
        <>
          <DemoChoice
            label="Where"
            options={PLACES}
            value={place}
            onChange={setPlace}
          />
          <DemoChoice
            label="enabled"
            options={SETTINGS}
            value={enabled}
            onChange={setEnabled}
          />
        </>
      }
      className="h-52 overflow-clip"
    >
      <p className="absolute inset-x-0 top-9 mx-auto w-fit rounded-2xl border bg-background px-9 py-5 font-heading text-[28px]/8 font-medium tracking-[-0.03em]">
        {place === "Development" ? "localhost:3000" : "Your site"}
      </p>
      <AnimatePresence initial={false}>
        {isOn && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16, transition: { duration: 0.15 } }}
            transition={SETTLE}
            className="absolute inset-x-0 bottom-5 mx-auto w-fit"
          >
            <DemoToolbar />
          </motion.div>
        )}
      </AnimatePresence>
    </Demo>
  );
}

export default SwitchDemo;
