"use client";

import { motion, stagger } from "motion/react";
import Comment from "@/components/home/comment";
import { usePlayOnce } from "@/hooks/use-play-once";
import { EASE_OUT, SETTLE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const emails = [
  { mine: false, text: "Can you change the text on the button?" },
  { mine: true, text: "Which button?" },
  { mine: false, text: "The one near the top." },
  { mine: true, text: "There are three near the top." },
  { mine: false, text: "The dark one. I’ll send a screenshot." },
] as const;

const DELAYS = [2400, 600]; // Waits for the emails beside it to finish.

function Comparison() {
  const { ref, step } = usePlayOnce(DELAYS);
  const changed = step >= 1;
  const replied = step >= 2;

  return (
    <section aria-labelledby="comparison-title" className="line-bleed">
      <h2
        id="comparison-title"
        className="max-w-208 px-5 py-16 text-[28px]/8.5 font-medium tracking-[-0.03em] md:px-8 md:py-24 md:text-5xl/13"
      >
        Point at it.{" "}
        <span className="text-muted-foreground">
          No more screenshots with red arrows, or emails about “the button near
          the top”.
        </span>
      </h2>
      <div className="grid border-t md:grid-cols-2 md:divide-x">
        <figure className="min-w-0 p-2">
          <motion.ol
            aria-hidden="true"
            variants={{
              shown: { transition: { delayChildren: stagger(0.45) } },
            }}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.7 }}
            className="flex h-88 flex-col justify-center gap-2 rounded-lg bg-secondary/60 canvas-dots px-[max(1rem,50%-10rem)] text-[13px]/5 dark:bg-card/60"
          >
            {emails.map(({ mine, text }) => (
              <motion.li
                key={text}
                variants={{
                  hidden: { opacity: 0, y: 8 },
                  shown: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className={cn(
                  "w-fit rounded-2xl px-3.5 py-2",
                  mine
                    ? "ml-auto rounded-br-sm bg-neutral-200 dark:bg-neutral-800"
                    : "rounded-bl-sm bg-background ring ring-border",
                )}
              >
                {text}
              </motion.li>
            ))}
          </motion.ol>
          <figcaption className="px-3 pt-7 pb-6 md:px-6 md:pb-8">
            <h3 className="text-2xl/7 font-medium tracking-[-0.02em]">
              By email.
            </h3>
            <p className="mt-2 text-[15px]/6 text-muted-foreground">
              Five messages in, and you’re still looking for the button.
            </p>
          </figcaption>
        </figure>
        <figure className="min-w-0 p-2 max-md:border-t">
          <div
            ref={ref}
            aria-hidden="true"
            className="flex h-88 items-center justify-center rounded-lg bg-secondary/60 canvas-dots px-4 dark:bg-card/60"
          >
            <div className="h-54.5 w-full max-w-80">
              <div className="relative flex h-12 w-44 items-center justify-center rounded-full bg-foreground text-[15px] font-medium text-background">
                <motion.span
                  key={changed ? "new" : "old"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SETTLE}
                >
                  {changed ? "Book a Visit" : "Learn More"}
                </motion.span>
                <span className="absolute top-8 -right-1 size-7 rounded-full rounded-tl-xs border-2 border-white bg-brand shadow-sm" />
              </div>
              <div className="mt-6 overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl inset-ring inset-ring-white/10 *:first:p-4">
                <Comment name="Maya Rao" time="2m ago">
                  Can this say “Book a Visit”?
                </Comment>
                <motion.div
                  initial={false}
                  animate={{
                    height: replied ? "auto" : 0,
                    opacity: replied ? 1 : 0,
                  }}
                  transition={SETTLE}
                >
                  <div className="border-t border-white/8 p-4">
                    <Comment name="Sam Ortiz" time="Just now">
                      Done.
                    </Comment>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
          <figcaption className="px-3 pt-7 pb-6 md:px-6 md:pb-8">
            <h3 className="text-2xl/7 font-medium tracking-[-0.02em]">
              With Overnote.
            </h3>
            <p className="mt-2 text-[15px]/6 text-muted-foreground">
              One comment, on the button itself.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default Comparison;
