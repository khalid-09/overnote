import { motion, type Variants } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

const colors = {
  "Maya Rao": "bg-violet-700",
  "Sam Ortiz": "bg-teal-700",
  "Ines Holm": "bg-orange-700",
} as const;

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 6, transition: { duration: 0 } },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};

type CommentProps = {
  name: keyof typeof colors;
  time: React.ReactNode;
  children: React.ReactNode;
};

/** Reveals line by line inside a parent that animates to "shown". */
function Comment({ name, time, children }: CommentProps) {
  return (
    <article className="text-[13px]/5">
      <motion.p variants={lineVariants} className="flex gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white",
            colors[name],
          )}
        >
          {name.replace(/[^A-Z]/g, "")}
        </span>
        <span className="flex h-5 min-w-0 items-baseline gap-2">
          <span className="truncate font-semibold text-white">{name}</span>
          <span className="shrink-0 text-xs/5 text-white/62">{time}</span>
        </span>
      </motion.p>
      <motion.p variants={lineVariants} className="-mt-1 ps-8 text-white/86">
        {children}
      </motion.p>
    </article>
  );
}

export default Comment;
