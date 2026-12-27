"use client";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import type { TOCItemType } from "fumadocs-core/toc";
import { ChevronUpIcon } from "lucide-react";
import { useState } from "react";
import TocPillTitle from "@/components/docs/toc-pill-title";
import { useCurrentHeading } from "@/hooks/use-current-heading";
import { cn } from "@/lib/utils";

type DocsTocPillProps = {
  toc: TOCItemType[];
};

const showCurrent = (list: HTMLElement | null) => {
  const link = list?.querySelector<HTMLElement>("[aria-current]");
  if (list && link) {
    list.scrollTop = link.offsetTop - list.clientHeight / 2;
  }
};

function DocsTocPill({ toc }: DocsTocPillProps) {
  const { ref, current, pick } = useCurrentHeading(toc);
  const [open, setOpen] = useState(false);

  if (toc.length === 0) return null;

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center xl:hidden"
    >
      {/* A border or box shadow would be clipped along with the card. */}
      <div className="pointer-events-auto relative flex w-[min(22rem,100vw-2rem)] justify-center drop-shadow-[0_0_0.75px_rgb(0_0_0/0.4),0_8px_20px_rgb(0_0_0/0.14)] dark:drop-shadow-[0_0_0.75px_rgb(255_255_255/0.6),0_8px_20px_rgb(0_0_0/0.5)]">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="group/pill relative z-10 flex h-11 w-60 shrink-0 touch-manipulation items-center gap-3 rounded-full bg-popover px-5 text-start text-sm/5 font-medium transition-[width] duration-300 ease-out-strong select-none focus-visible:-outline-offset-2 motion-reduce:transition-none data-open:w-full">
            <span className="sr-only">On this page: </span>
            <TocPillTitle current={current}>{toc[current]?.title}</TocPillTitle>
            <span
              aria-hidden="true"
              className="text-xs font-normal text-muted-foreground tabular-nums"
            >
              {current + 1}/{toc.length}
            </span>
            <ChevronUpIcon
              aria-hidden="true"
              className="-me-1 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-300 ease-out-strong group-data-open/pill:rotate-180 motion-reduce:transition-none"
            />
          </PopoverTrigger>
          <PopoverContent
            inline
            initialFocus="content"
            className="absolute inset-x-0 bottom-0 bg-popover pb-11 text-popover-foreground transition-[clip-path] duration-300 ease-out-strong outline-none [clip-path:inset(0_round_1.375rem)] data-ending-style:duration-200 data-ending-style:[clip-path:inset(calc(100%-2.75rem)_calc(50%-7.5rem)_0_round_1.375rem)] data-starting-style:[clip-path:inset(calc(100%-2.75rem)_calc(50%-7.5rem)_0_round_1.375rem)] motion-reduce:transition-none"
          >
            <PopoverTitle className="sr-only">On this page</PopoverTitle>
            <div
              ref={showCurrent}
              className="relative max-h-[min(28rem,100dvh-10rem)] overflow-y-auto overscroll-contain border-b py-2"
            >
              <ul>
                {toc.map(({ url, title, depth }, row) => (
                  <li key={url}>
                    <a
                      href={url}
                      title={typeof title === "string" ? title : undefined}
                      aria-current={row === current ? "location" : undefined}
                      onClick={() => {
                        pick(row);
                        setOpen(false);
                      }}
                      className={cn(
                        "block truncate rounded-lg px-5 py-2.5 text-sm/5 text-muted-foreground transition-[color,font-weight] duration-300 ease-out-strong hover:text-foreground focus-visible:-outline-offset-2 aria-[current=location]:font-medium aria-[current=location]:text-foreground motion-reduce:transition-none",
                        depth > 2 && "ps-8",
                        Math.abs(row - current) === 1 && "text-foreground/75",
                      )}
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export default DocsTocPill;
