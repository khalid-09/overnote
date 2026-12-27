import type { TOCItemType } from "fumadocs-core/toc";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useRef, useState } from "react";

const SETTLE_MS = 150;

const measureStops = (toc: TOCItemType[]) => {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const tops = toc.map(({ url }) => {
    const heading = document.getElementById(decodeURIComponent(url.slice(1)));
    if (!heading) return end;
    return (
      heading.getBoundingClientRect().top +
      window.scrollY -
      Number.parseFloat(getComputedStyle(heading).scrollMarginTop)
    );
  });

  // The last headings can't reach the top of the window, so they share the
  // scroll that is left.
  const found = tops.findIndex((top) => top >= end);
  const first = found === -1 ? tops.length : found;
  const from = tops[first - 1] ?? 0;
  const step = (end - from) / (tops.length - first);
  return tops.map((top, index) =>
    index < first ? top : from + step * (index - first + 1),
  );
};

/** The index of the heading being read. `ref` starts and stops the tracking. */
export const useCurrentHeading = (toc: TOCItemType[]) => {
  const { scrollY } = useScroll();
  const [current, setCurrent] = useState(0);
  const stops = useRef<number[]>([]);
  const jump = useRef<number>(undefined);

  const follow = useCallback(() => {
    const passed = stops.current.filter((stop) => stop <= window.scrollY + 1);
    setCurrent(Math.max(0, passed.length - 1));
  }, []);

  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return undefined;
      const observer = new ResizeObserver(() => {
        stops.current = measureStops(toc);
        follow();
      });
      observer.observe(document.body);
      return () => observer.disconnect();
    },
    [toc, follow],
  );

  // A jump scrolls past other headings, and the page can be too short to reach
  // the picked one, so scrolling doesn't change what's current until it ends.
  const settle = () => {
    window.clearTimeout(jump.current);
    jump.current = window.setTimeout(() => {
      jump.current = undefined;
    }, SETTLE_MS);
  };

  useMotionValueEvent(scrollY, "change", () => {
    if (jump.current) settle();
    else follow();
  });

  const pick = (next: number) => {
    settle();
    setCurrent(next);
  };

  return { ref, current, pick };
};
