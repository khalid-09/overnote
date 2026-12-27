"use client";

import { RotateCcwIcon } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { useState } from "react";

const PARTS = [
  { at: 0.5, text: "Found Next.js 16.5.3 and React 19.3.1" },
  {
    at: 1.2,
    text: "What’s your Postgres database URL?\npostgres://user:password@host/database",
  },
  {
    at: 2.1,
    text: "Changes\nRun     npm i overnote\nCreate  overnote.config.ts\nCreate  app/api/overnote/[[...path]]/route.ts\nAdd to  .env.local\nEdit    app/layout.tsx",
  },
  { at: 3, text: "Make these changes?\nYes" },
  { at: 3.7, text: "Installed overnote" },
  { at: 4.6, text: "Changes made" },
];

const DONE_AT = 4.95;

const lineVariants: Variants = {
  hidden: { opacity: 0 },
  shown: (delay: number) => ({
    opacity: 1,
    transition: { delay, duration: 0.3 },
  }),
};

function InitDemo() {
  const [run, setRun] = useState(0);
  const reduced = useReducedMotion();

  return (
    <figure className="overflow-hidden rounded-2xl bg-neutral-900 text-white inset-ring inset-ring-white/10">
      <figcaption className="flex min-h-11 items-center justify-between border-b border-white/8 ps-4 pe-2 md:ps-5">
        <span className="font-mono text-xs text-white/62">What you’ll see</span>
        <button
          type="button"
          onClick={() => setRun(run + 1)}
          className="flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-white/62 transition-[scale] duration-150 hover:bg-white/10 hover:text-white active:scale-97"
        >
          <RotateCcwIcon aria-hidden="true" className="size-3.5" />
          Replay
        </button>
      </figcaption>
      <motion.div
        key={run}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.7 }}
        tabIndex={0}
        role="group"
        aria-label="Output of overnote init"
        className="scrollbar-thin overflow-x-auto px-4 py-5 font-mono text-[13px]/6 scheme-dark focus-visible:-outline-offset-2 md:px-5"
      >
        <p>
          <span className="text-white/50 select-none">$ </span>npx overnote init
        </p>
        <ol className="ms-1 mt-3 list-none! space-y-0! border-l border-white/16 ps-0!">
          {PARTS.map(({ at, text }) => (
            <motion.li
              key={text}
              variants={lineVariants}
              custom={reduced ? 0 : at}
              className="relative py-1.5 ps-5 whitespace-pre text-white/62 first-line:text-white before:absolute before:top-3.5 before:-left-1 before:size-1.75 before:rounded-full before:bg-ring"
            >
              {text}
            </motion.li>
          ))}
        </ol>
        <motion.p
          variants={lineVariants}
          custom={reduced ? 0 : DONE_AT}
          className="mt-3"
        >
          Overnote is set up.
        </motion.p>
      </motion.div>
    </figure>
  );
}

export default InitDemo;
