"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTour } from "@/hooks/use-tour";
import { SETTLE } from "@/lib/motion";

type SetupTabsProps = {
  steps: {
    title: string;
    text: string;
    path: string;
    code: string;
  }[];
  html: string[]; // The highlighted code of each step.
};

const TOUR = [
  "Run one command",
  "It adds a config",
  "It adds a route",
  "It shows the toolbar",
] as const;

function SetupTabs({ steps, html }: SetupTabsProps) {
  const { ref, current, pick, stop } = useTour<string>(TOUR);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
  };

  return (
    <div ref={ref} onPointerDown={stop} onFocus={stop}>
      <Tabs
        orientation="vertical"
        value={current}
        onValueChange={(title) => pick(String(title))}
        className="grid grid-cols-1 gap-0 border-t lg:grid-cols-[1fr_2fr]"
      >
        <TabsList
          variant="line"
          aria-label="Setup steps"
          className="w-full items-stretch justify-start gap-0 p-0 group-data-vertical/tabs:h-full"
        >
          {steps.map(({ title, text }, index) => (
            <TabsTrigger
              key={title}
              value={title}
              className="group/step h-auto flex-1 items-start gap-4 rounded-none border-0 p-5 text-left whitespace-normal not-last:border-b not-last:border-border after:hidden focus-visible:ring-inset md:px-8 lg:py-7 dark:group-data-[variant=line]/tabs-list:aria-selected:border-border"
            >
              {title === current && (
                <motion.span
                  layoutId="setup-step"
                  transition={SETTLE}
                  className="absolute inset-y-0 -right-px w-0.5 bg-foreground max-lg:hidden"
                />
              )}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-muted-foreground tabular-nums transition-colors duration-300 group-aria-selected/step:bg-foreground group-aria-selected/step:text-background">
                {index + 1}
              </span>
              <span>
                <span className="block font-heading text-xl/7 tracking-[-0.02em]">
                  {title}
                </span>
                <span className="mt-0.5 block text-[15px]/6 font-normal text-pretty text-muted-foreground">
                  {text}
                </span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-w-0 p-2 max-lg:border-t lg:border-l">
          <div className="flex h-full items-center rounded-lg bg-secondary/60 canvas-dots px-3 py-8 sm:px-8 lg:min-h-104 dark:bg-card/60">
            {steps.map(({ title, path, code }, index) => (
              <TabsContent
                key={title}
                value={title}
                className="mx-auto w-full max-w-xl min-w-0"
              >
                <figure className="overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-2xl inset-ring inset-ring-white/10">
                  <figcaption className="flex min-h-11 items-center justify-between gap-3 border-b border-white/8 py-1.5 ps-4 pe-2 md:ps-5">
                    <code className="min-w-0 font-mono text-xs/4.5 wrap-anywhere text-white/62">
                      {path}
                    </code>
                    <button
                      type="button"
                      onClick={() => copy(code)}
                      className="flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-white/62 transition-[color,background-color,scale] duration-150 hover:bg-white/10 hover:text-white active:scale-97"
                    >
                      {copied ? (
                        <CheckIcon aria-hidden="true" className="size-3.5" />
                      ) : (
                        <CopyIcon aria-hidden="true" className="size-3.5" />
                      )}
                      <span aria-live="polite">
                        {copied ? "Copied" : "Copy"}
                      </span>
                    </button>
                  </figcaption>
                  <div className="min-h-58 px-4 py-5 md:px-5">
                    <div
                      className="code scrollbar-thin overflow-x-auto overflow-y-hidden font-mono text-[13px]/6 scheme-dark"
                      dangerouslySetInnerHTML={{ __html: html[index] ?? "" }}
                    />
                  </div>
                </figure>
              </TabsContent>
            ))}
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default SetupTabs;
