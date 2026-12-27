import {
  AnimatePresence,
  motion,
  type TargetAndTransition,
} from "motion/react";

const HIDDEN: TargetAndTransition = {
  opacity: 0,
  scale: 0.25,
  filter: "blur(4px)",
};

type IconSwapProps = {
  name: string;
  children: React.ReactNode;
};

/** Cross-fades to the new icon whenever `name` changes. */
function IconSwap({ name, children }: IconSwapProps) {
  return (
    <span aria-hidden="true" className="grid *:col-start-1 *:row-start-1">
      <AnimatePresence initial={false}>
        <motion.span
          key={name}
          initial={HIDDEN}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={HIDDEN}
          transition={{ type: "spring", duration: 0.3, bounce: 0 }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default IconSwap;
