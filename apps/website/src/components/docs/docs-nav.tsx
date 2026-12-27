"use client";

import type { Root } from "fumadocs-core/page-tree";
import Link from "next/link";
import { usePathname } from "next/navigation";

type DocsNavProps = {
  tree: Root;
  onPick?: () => void;
};

function DocsNav({ tree, onPick }: DocsNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Docs"
      className="relative isolate px-3 text-sm [anchor-scope:--docs-page] md:px-5"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-3 top-[anchor(top)] bottom-[anchor(bottom)] -z-10 hidden rounded-lg bg-secondary transition-[top,bottom] duration-250 ease-out-strong [position-anchor:--docs-page] supports-[anchor-scope:--a]:block motion-reduce:transition-none md:inset-x-5"
      />
      <ul>
        {tree.children.map((node) => {
          if (node.type === "separator") {
            return (
              <li
                key={node.$id}
                className="px-2 pb-1.5 text-[13px]/5 font-medium not-first:pt-6 md:px-3"
              >
                {node.name}
              </li>
            );
          }
          if (node.type !== "page") return null;

          return (
            <li key={node.url}>
              <Link
                href={node.url}
                onClick={onPick}
                aria-current={node.url === pathname ? "page" : undefined}
                className="block truncate rounded-lg p-2 text-sm/5 text-muted-foreground hover:text-foreground focus-visible:-outline-offset-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:[anchor-name:--docs-page] not-supports-[anchor-scope:--a]:aria-[current=page]:bg-secondary md:px-3 lg:py-1.5"
              >
                {node.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default DocsNav;
