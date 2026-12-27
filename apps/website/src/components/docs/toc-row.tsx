import type { TOCItemType } from "fumadocs-core/toc";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DOTS =
  "bg-[radial-gradient(circle,currentColor_0.8px,transparent_1.1px)] bg-size-[5px_4px] bg-right";

type TocRowProps = {
  item: TOCItemType;
  number: string;
  current: boolean;
  open: boolean;
  onPick: () => void;
};

function TocRow({ item, number, current, open, onPick }: TocRowProps) {
  const reduced = useReducedMotion();

  return (
    <a
      href={item.url}
      title={typeof item.title === "string" ? item.title : undefined}
      aria-current={current ? "location" : undefined}
      onClick={onPick}
      className={cn(
        "flex items-center gap-1.5 rounded-sm py-1.5 text-[13px]/5 text-muted-foreground transition-colors duration-200 hover:text-foreground hover:duration-0 focus-visible:-outline-offset-2",
        open && "text-foreground",
      )}
    >
      <span className="truncate">{item.title}</span>
      <span
        aria-hidden="true"
        className={cn(
          "relative h-1 min-w-3 flex-1 translate-y-0.75 text-foreground/22",
          DOTS,
        )}
      >
        <AnimatePresence initial={false}>
          {current && (
            <motion.span
              initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: reduced ? 0 : 0.28, ease: EASE_OUT }}
              className={cn("absolute inset-0 text-foreground", DOTS)}
            />
          )}
        </AnimatePresence>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "w-5 shrink-0 text-end font-heading text-sm/5 font-medium text-muted-foreground tabular-nums transition-colors duration-150",
          current && "text-foreground delay-150 motion-reduce:delay-0",
        )}
      >
        {number}
      </span>
    </a>
  );
}

export default TocRow;
