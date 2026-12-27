"use client";

import { motion, stagger } from "motion/react";
import Comment from "@/components/home/comment";
import { buttonVariants } from "@/components/ui/button";
import { useTour } from "@/hooks/use-tour";
import { GITHUB_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const THREADS = [
  {
    id: "headline",
    comment: "Love this line. Is it live yet?",
    by: "Maya Rao",
    time: "5m ago",
    reply: "You’re looking at it.",
    replyTime: "Just now",
  },
  {
    id: "database",
    comment: "So nobody else stores our comments?",
    by: "Ines Holm",
    time: "1h ago",
    reply: "Nobody. It’s our own Postgres.",
    replyTime: "52m ago",
  },
  {
    id: "github",
    comment: "What does this cost us?",
    by: "Maya Rao",
    time: "2h ago",
    reply: "Nothing. It’s open source.",
    replyTime: "2h ago",
  },
] as const;

type ThreadId = (typeof THREADS)[number]["id"];

const TOUR = ["headline", "database", "github"] as const;

function Hero() {
  const { ref, current, picked, pick } = useTour<ThreadId>(TOUR, 2400);

  const pin = (id: ThreadId, className: string) => ({
    type: "button" as const,
    "aria-pressed": current === id,
    onClick: () => pick(id),
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") pick(id);
    },
    className: cn(
      "size-7 origin-top-left rounded-full rounded-tl-xs border-2 border-white shadow-sm transition-[opacity,scale,background-color] duration-500 ease-out-strong before:absolute before:-inset-2 motion-reduce:transition-none starting:scale-75 starting:opacity-0",
      current === id ? "scale-115 bg-brand" : "bg-neutral-950",
      className,
    ),
  });

  return (
    <section ref={ref} aria-labelledby="hero-title">
      <div className="px-5 pt-14 pb-11 md:px-8 md:pt-32 md:pb-14">
        <div className="relative w-fit">
          <h1
            id="hero-title"
            className="text-[clamp(2rem,11.1vw,6.25rem)] leading-[0.95] font-medium tracking-[-0.04em]"
          >
            Your website,
            <br />
            open for comments
          </h1>
          <button
            aria-label="Comment on the headline"
            {...pin("headline", "absolute top-full -right-2 md:-right-4")}
          />
        </div>
      </div>
      <div className="line-bleed grid lg:grid-cols-[2fr_1fr]">
        <div className="px-5 py-8 md:px-8 md:py-12">
          <p className="max-w-lg text-lg/7 text-pretty text-muted-foreground">
            Overnote adds Figma-style comments to your Next.js site. Clients
            click what they mean and say it there. You host it, so every word
            stays in your own{" "}
            <span className="whitespace-nowrap">
              database.
              <button
                aria-label="Comment on where the data is kept"
                {...pin("database", "relative -my-2 ml-1 align-middle")}
              />
            </span>
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <a href="#setup" className={buttonVariants({ size: "lg" })}>
              Get Started
            </a>
            <div className="relative">
              <a
                href={GITHUB_URL}
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                View on GitHub
              </a>
              <button
                aria-label="Comment on the GitHub button"
                {...pin("github", "absolute top-6 left-[calc(100%-0.5rem)]")}
              />
            </div>
          </div>
        </div>
        <div className="px-5 py-8 max-lg:border-t md:px-8 lg:border-l">
          <div
            aria-live={picked ? "polite" : "off"}
            className="grid rounded-2xl bg-neutral-900 shadow-2xl inset-ring inset-ring-white/10"
          >
            {THREADS.map(({ id, comment, by, time, reply, replyTime }) => (
              <motion.div
                key={id}
                variants={{
                  shown: { transition: { delayChildren: stagger(0.11) } },
                }}
                initial={false}
                animate={id === current ? "shown" : "hidden"}
                // Stacked in one cell, so switching never moves the page.
                className={cn(
                  "col-start-1 row-start-1 divide-y divide-white/8 *:p-4",
                  id !== current && "invisible",
                )}
              >
                <Comment name={by} time={time}>
                  {comment}
                </Comment>
                <Comment name="Sam Ortiz" time={replyTime}>
                  {reply}
                </Comment>
              </motion.div>
            ))}
          </div>
          <p className="mt-3.5 px-1 text-xs/5 text-muted-foreground">
            Pick a pin to read its comment.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Hero;
