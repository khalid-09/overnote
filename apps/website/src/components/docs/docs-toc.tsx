"use client";

import type { TOCItemType } from "fumadocs-core/toc";
import { AnimatePresence, motion } from "motion/react";
import TocRow from "@/components/docs/toc-row";
import { useCurrentHeading } from "@/hooks/use-current-heading";
import { EASE_OUT } from "@/lib/motion";

type Heading = { item: TOCItemType; index: number };
type Section = Heading & { children: Heading[] };

const toSections = (toc: TOCItemType[]): Section[] => {
  const sections: Section[] = [];
  for (const [index, item] of toc.entries()) {
    const parent = sections.at(-1);
    if (item.depth > 2 && parent) parent.children.push({ item, index });
    else sections.push({ item, index, children: [] });
  }
  return sections;
};

type DocsTocProps = {
  toc: TOCItemType[];
};

function DocsToc({ toc }: DocsTocProps) {
  const { ref, current, pick } = useCurrentHeading(toc);

  if (toc.length === 0) return null;

  return (
    <nav
      ref={ref}
      aria-labelledby="docs-toc"
      className="sticky top-14 max-h-[calc(100dvh-3.5rem)] w-60 overflow-y-auto overscroll-contain py-14 ps-6 pe-2 2xl:w-72"
    >
      <p
        id="docs-toc"
        className="pb-3 font-heading text-lg/6 font-medium tracking-[-0.01em]"
      >
        Contents
      </p>
      <ul>
        {toSections(toc).map(({ item, index, children }, section) => {
          const open =
            current === index ||
            children.some((child) => child.index === current);

          return (
            <li key={item.url}>
              <TocRow
                item={item}
                number={`${section + 1}`}
                current={current === index}
                open={open}
                onPick={() => pick(index)}
              />
              <AnimatePresence initial={false}>
                {open && children.length > 0 && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: { duration: 0.18, ease: EASE_OUT },
                    }}
                    transition={{ duration: 0.24, ease: EASE_OUT }}
                    className="overflow-hidden"
                  >
                    {children.map((child, place) => (
                      <li key={child.item.url} className="ps-3">
                        <TocRow
                          item={child.item}
                          number={`${section + 1}.${place + 1}`}
                          current={current === child.index}
                          open={current === child.index}
                          onPick={() => pick(child.index)}
                        />
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default DocsToc;
