import { findNeighbour } from "fumadocs-core/page-tree";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { source } from "@/lib/source";
import { cn } from "@/lib/utils";

type DocsPagerProps = {
  url: string;
};

function DocsPager({ url }: DocsPagerProps) {
  const { previous, next } = findNeighbour(source.getPageTree(), url);
  const links = [
    { label: "Previous", page: previous, Icon: ArrowLeftIcon },
    { label: "Next", page: next, Icon: ArrowRightIcon },
  ];

  return (
    <nav
      aria-label="Previous and next page"
      className="grid grid-cols-2 gap-3 px-(--docs-gutter) pb-16 md:gap-4 lg:pb-24"
    >
      {links.map(({ label, page, Icon }) =>
        page ? (
          <Link
            key={label}
            href={page.url}
            className={cn(
              "group/pager flex min-w-0 flex-col rounded-xl border p-4 transition-[scale] duration-150 ease-out-strong hover:bg-secondary/60 active:scale-98 motion-reduce:transition-none md:px-5 dark:hover:bg-card/60",
              label === "Next" && "items-end text-right",
            )}
          >
            <span className="flex items-center gap-1.5 text-[13px]/5 text-muted-foreground">
              {label === "Next" && label}
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-3.5 transition-transform duration-150 ease-out-strong motion-reduce:transition-none",
                  label === "Next"
                    ? "group-hover/pager:translate-x-1"
                    : "group-hover/pager:-translate-x-1",
                )}
              />
              {label === "Previous" && label}
            </span>
            <span className="mt-1 font-heading text-base/6 font-medium text-balance md:text-lg/6">
              {page.name}
            </span>
          </Link>
        ) : (
          <span key={label} />
        ),
      )}
    </nav>
  );
}

export default DocsPager;
