"use client";

import { Fragment } from "react";
import Demo from "@/components/docs/demos/demo";
import { useTour } from "@/hooks/use-tour";
import { cn } from "@/lib/utils";

const STOPS = {
  Toolbar: {
    where: "In the browser",
    caption:
      "The toolbar sends the comment, the page’s path and the element it was left on.",
  },
  "/api/overnote": {
    where: "A route in your app",
    caption: "Your route checks that Overnote is on and who’s asking.",
  },
  Postgres: {
    where: "Your database",
    caption: "The comment is saved next to your app’s own tables.",
  },
};

type Stop = keyof typeof STOPS;

const ORDER = ["Toolbar", "/api/overnote", "Postgres"] as const;

function PathDemo() {
  const { ref, current, pick } = useTour<Stop>(ORDER, 2200);
  const reached = ORDER.indexOf(current);

  return (
    <Demo
      label="Where a comment goes"
      caption={STOPS[current].caption}
      className="px-4 py-12"
    >
      <div
        ref={ref}
        className="mx-auto flex max-w-2xl items-center max-sm:flex-col"
      >
        {ORDER.map((stop, index) => (
          <Fragment key={stop}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className="h-0.5 flex-1 overflow-hidden bg-foreground/12 max-sm:h-7 max-sm:w-0.5 max-sm:flex-none sm:min-w-4"
              >
                <span
                  className={cn(
                    "block size-full origin-top-left bg-brand transition-[scale] duration-500 ease-in-out-strong motion-reduce:transition-none",
                    index > reached &&
                      "scale-x-0 max-sm:scale-x-100 max-sm:scale-y-0",
                  )}
                />
              </span>
            )}
            <button
              type="button"
              aria-pressed={stop === current}
              onClick={() => pick(stop)}
              className={cn(
                "rounded-xl border bg-background px-4 py-3 text-left transition-[border-color,scale] duration-300 active:scale-98 motion-reduce:transition-none max-sm:w-56",
                stop === current && "border-brand dark:border-ring",
              )}
            >
              <span className="block text-sm/5 font-medium">{stop}</span>
              <span className="block text-[13px]/5 text-muted-foreground">
                {STOPS[stop].where}
              </span>
            </button>
          </Fragment>
        ))}
      </div>
    </Demo>
  );
}

export default PathDemo;
