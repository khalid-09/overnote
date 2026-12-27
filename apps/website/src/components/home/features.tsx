"use client";

import { CheckIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Comment from "@/components/home/comment";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlayOnce } from "@/hooks/use-play-once";
import { SETTLE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LINK_DELAYS = [900, 800];
const INBOX_DELAYS = [1200, 1100];

const FIXED = {
  name: "Ines Holm",
  time: "4m ago",
  body: "This is cut off on my phone.",
} as const;

const OPEN = [
  { name: "Maya Rao", time: "1h ago", body: "Can we use the team photo?" },
  { name: "Sam Ortiz", time: "3h ago", body: "Waiting on the new price." },
] as const;

const RESOLVED = [
  {
    name: "Maya Rao",
    time: "Resolved 2h ago",
    body: "Can the headline be bigger?",
  },
  {
    name: "Ines Holm",
    time: "Resolved 1d ago",
    body: "Our phone number is out of date.",
  },
] as const;

function Features() {
  const link = usePlayOnce(LINK_DELAYS);
  const copied = link.step >= 1;
  const opened = link.step >= 2;

  const inbox = usePlayOnce(INBOX_DELAYS);
  const marked = inbox.step >= 1;
  const moved = inbox.step >= 2;

  const tabs = [
    { name: "Open", notes: moved ? OPEN : [FIXED, ...OPEN] },
    {
      name: "Resolved",
      notes: moved
        ? [{ ...FIXED, time: "Resolved just now" }, ...RESOLVED]
        : RESOLVED,
    },
  ];

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="line-bleed scroll-mt-14"
    >
      <h2
        id="features-title"
        className="max-w-208 px-5 py-16 text-[28px]/8.5 font-medium tracking-[-0.03em] md:px-8 md:py-24 md:text-5xl/13"
      >
        Stays on the page.{" "}
        <span className="text-muted-foreground">
          From the first click to “done”, nobody has to open another tool.
        </span>
      </h2>

      <figure className="grid grid-cols-1 border-t lg:grid-cols-[1fr_2fr]">
        <div className="min-w-0 p-2 lg:order-last lg:border-l">
          <motion.div
            aria-hidden="true"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.7 }}
            className="flex h-104 items-center justify-center rounded-lg bg-secondary/60 canvas-dots px-5 dark:bg-card/60"
          >
            <div className="relative h-80 w-full max-w-xl *:absolute *:bg-background *:shadow-2xl *:ring *:ring-border dark:*:bg-neutral-900">
              {["desktop", "phone"].map((screen) => (
                <div
                  key={screen}
                  className={cn(
                    "group/screen",
                    screen === "phone"
                      ? "right-0 bottom-0 h-71 w-34 rounded-2xl sm:w-38"
                      : "top-0 left-0 h-68 w-[86%] overflow-hidden rounded-xl",
                  )}
                  data-screen={screen}
                >
                  <div className="flex h-11 items-center justify-between border-b px-5 group-data-[screen=phone]/screen:h-9 group-data-[screen=phone]/screen:px-3.5">
                    <span className="size-3 rounded-full bg-foreground" />
                    <span className="h-1.5 w-12 rounded-full bg-foreground/12 group-data-[screen=phone]/screen:w-6" />
                  </div>
                  <div className="grid gap-4 p-3.5 group-data-[screen=desktop]/screen:grid-cols-2 group-data-[screen=desktop]/screen:gap-6 group-data-[screen=desktop]/screen:p-5">
                    <div className="h-19 rounded-lg bg-foreground/6 group-data-[screen=desktop]/screen:order-last group-data-[screen=desktop]/screen:h-48" />
                    <div className="group-data-[screen=desktop]/screen:pt-3">
                      <div className="h-3 rounded-full bg-foreground" />
                      <div className="mt-2 h-3 w-2/3 rounded-full bg-foreground" />
                      <div className="mt-4 h-1.5 w-11/12 rounded-full bg-foreground/12" />
                      <div className="mt-2 h-1.5 w-3/4 rounded-full bg-foreground/12" />
                      <div className="relative mt-5 flex h-8 items-center justify-center rounded-full bg-foreground text-[11px] font-medium whitespace-nowrap text-background group-data-[screen=desktop]/screen:w-22 sm:group-data-[screen=desktop]/screen:w-26">
                        Book a Visit
                        <motion.span
                          variants={{
                            hidden: { opacity: 0, scale: 0.75 },
                            shown: { opacity: 1, scale: 1 },
                          }}
                          transition={{ ...SETTLE, delay: 0.35 }}
                          className="absolute top-4.5 -right-2 size-6 origin-top-left rounded-full rounded-tl-xs border-2 border-white bg-brand shadow-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
        <figcaption className="px-5 pt-5 pb-8 md:px-8 md:pb-10 lg:self-end">
          <h3 className="text-2xl/7 font-medium tracking-[-0.02em]">
            Pins that hold on.
          </h3>
          <p className="mt-2 max-w-md text-[15px]/6 text-muted-foreground">
            A comment belongs to the element it was left on. On a phone the page
            looks different, but the pin is still on the same button.
          </p>
        </figcaption>
      </figure>
      <div className="grid border-t md:grid-cols-2 md:divide-x">
        <figure className="min-w-0 p-2">
          <div
            ref={link.ref}
            aria-hidden="true"
            className="flex h-88 items-center justify-center overflow-hidden rounded-lg bg-secondary/60 canvas-dots px-4 dark:bg-card/60"
          >
            <div className="w-full max-w-80 space-y-3 text-xs/4.5 text-white/62 *:rounded-2xl *:bg-neutral-900 *:p-4 *:shadow-2xl *:inset-ring *:inset-ring-white/10">
              <motion.div
                initial={false}
                animate={{ y: opened ? 0 : 68 }}
                transition={SETTLE}
              >
                <p className="text-[13px]/5 font-semibold text-white">
                  Maya’s link is ready
                </p>
                <p>
                  Anyone who opens it comments as Maya, so send it only to them.
                </p>
                <div className="mt-3.5 flex h-10 items-center gap-2 rounded-full bg-white/6 ps-3.5 pe-1.25 text-white inset-ring inset-ring-white/14">
                  <span className="min-w-0 flex-1 truncate">
                    acme.com/#overnote=review-k3Vt9
                  </span>
                  <span
                    className={cn(
                      "flex h-7 w-20 items-center justify-center rounded-full font-semibold transition-colors duration-200",
                      copied ? "bg-white/10" : "bg-white text-neutral-950",
                    )}
                  >
                    {copied ? "Copied" : "Copy Link"}
                  </span>
                </div>
              </motion.div>
              <motion.div
                initial={false}
                animate={{ y: opened ? 0 : 24, opacity: opened ? 1 : 0 }}
                transition={SETTLE}
                className="flex gap-2.5"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-violet-700 text-[10px] font-semibold text-white">
                  MR
                </span>
                <div>
                  <p className="text-[13px]/5 font-semibold text-white">
                    Hi Maya, tell us what you think
                  </p>
                  <p className="mt-0.5">
                    Click Comment, then click anything on the page. Your
                    comments show as Maya Rao.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
          <figcaption className="px-3 pt-7 pb-6 md:px-6 md:pb-8">
            <h3 className="text-2xl/7 font-medium tracking-[-0.02em]">
              A link, not an account.
            </h3>
            <p className="mt-2 max-w-md text-[15px]/6 text-muted-foreground">
              Each client gets their own link. They open it and comment under
              their name, with no password.
            </p>
          </figcaption>
        </figure>
        <figure className="min-w-0 p-2 max-md:border-t">
          <div
            ref={inbox.ref}
            className="flex h-88 items-center justify-center rounded-lg bg-secondary/60 canvas-dots px-4 dark:bg-card/60"
          >
            <Tabs
              defaultValue="Open"
              className="h-64 w-full max-w-80 gap-0 overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl inset-ring inset-ring-white/10"
            >
              <TabsList
                aria-label="Inbox"
                className="w-full justify-start gap-1 rounded-none border-b border-white/8 bg-transparent px-2.5 py-2 group-data-horizontal/tabs:h-11"
              >
                {tabs.map(({ name, notes }) => (
                  <TabsTrigger
                    key={name}
                    value={name}
                    className="h-7 flex-none rounded-full px-3 text-xs text-white/62 transition-colors duration-150 hover:text-white aria-selected:bg-white/10 aria-selected:text-white dark:text-white/62 dark:aria-selected:border-transparent dark:aria-selected:bg-white/10"
                  >
                    {name}
                    <span
                      className={cn(
                        "tabular-nums",
                        name === "Open"
                          ? "flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white"
                          : "text-white/62",
                      )}
                    >
                      {notes.length}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map(({ name, notes }) => (
                <TabsContent key={name} value={name} className="py-1.5">
                  <AnimatePresence initial={false}>
                    {notes.map((note) => (
                      <motion.div
                        key={note.body}
                        exit={{ height: 0, opacity: 0 }}
                        transition={SETTLE}
                        className="overflow-hidden *:px-4 *:py-2.5"
                      >
                        <Comment
                          name={note.name}
                          time={
                            marked && note === FIXED ? (
                              <span className="inline-flex h-5 items-center gap-1 rounded-full bg-white/10 ps-1.5 pe-2 text-[11px] font-medium">
                                <CheckIcon
                                  aria-hidden="true"
                                  className="size-3"
                                />
                                Resolved
                              </span>
                            ) : (
                              note.time
                            )
                          }
                        >
                          {note.body}
                        </Comment>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </TabsContent>
              ))}
            </Tabs>
          </div>
          <figcaption className="px-3 pt-7 pb-6 md:px-6 md:pb-8">
            <h3 className="text-2xl/7 font-medium tracking-[-0.02em]">
              One inbox per page.
            </h3>
            <p className="mt-2 max-w-md text-[15px]/6 text-muted-foreground">
              See what’s open, what’s been resolved, and jump to any of it.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default Features;
