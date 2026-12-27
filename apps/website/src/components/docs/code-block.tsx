"use client";

import { useRef } from "react";
import CopyButton from "@/components/copy-button";

type CodeBlockProps = {
  title?: string;
  children?: React.ReactNode;
};

function CodeBlock({ title = "Terminal", children }: CodeBlockProps) {
  const ref = useRef<HTMLPreElement>(null);

  return (
    <figure className="overflow-hidden rounded-2xl bg-neutral-900 text-white inset-ring inset-ring-white/10">
      <figcaption className="flex min-h-11 items-center justify-between gap-3 border-b border-white/8 py-1.5 ps-4 pe-2 md:ps-5">
        <span className="min-w-0 font-mono text-xs/4.5 wrap-anywhere text-white/62">
          {title}
        </span>
        <CopyButton getText={() => ref.current?.textContent ?? ""} />
      </figcaption>
      <pre
        ref={ref}
        // Focusable, so a keyboard can scroll long lines.
        tabIndex={0}
        className="scrollbar-thin overflow-x-auto px-4 py-5 font-mono text-[13px]/6 scheme-dark focus-visible:-outline-offset-2 md:px-5"
      >
        {children}
      </pre>
    </figure>
  );
}

export default CodeBlock;
