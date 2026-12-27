"use client";

import { ArrowUpRightIcon } from "lucide-react";
import CopyIcon from "@/components/copy-icon";
import { useCopied } from "@/hooks/use-copied";
import { cn } from "@/lib/utils";

type PageActionsProps = {
  url: string;
  className?: string;
};

const PART =
  "flex h-full items-center gap-1.5 text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground focus-visible:-outline-offset-2 active:bg-secondary";

const readPage = async (file: string) => {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Couldn't load ${file}`);
  return response.text();
};

function PageActions({ url, className }: PageActionsProps) {
  const [copied, setCopied] = useCopied();
  const file = `${url}.md`;

  const copy = async () => {
    // Safari only copies during the click, so it gets the text as a promise.
    await navigator.clipboard.write([
      new ClipboardItem({ "text/plain": readPage(file) }),
    ]);
    setCopied(true);
  };

  return (
    <div
      className={cn(
        "flex h-9 w-fit shrink-0 divide-x overflow-hidden rounded-full border bg-background text-[13px]/5 font-medium md:h-8 dark:bg-card",
        className,
      )}
    >
      <button
        type="button"
        onClick={copy}
        className={cn(PART, "rounded-s-full ps-3.5 pe-3")}
      >
        <CopyIcon copied={copied} />
        {/* Both labels take up space, so the button keeps its width. */}
        <span className="grid text-start *:col-start-1 *:row-start-1">
          <span className={cn(copied && "invisible")}>Copy page</span>
          <span className={cn(!copied && "invisible")}>Copied</span>
        </span>
      </button>
      <a
        href={file}
        aria-label="View as Markdown"
        className={cn(PART, "rounded-e-full ps-3 pe-3.5")}
      >
        Markdown
        <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
      </a>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}

export default PageActions;
