"use client";

import { flattenTree, type Root } from "fumadocs-core/page-tree";
import {
  useHighlightQuery,
  useStaticSearch,
  type SearchResultItem,
} from "fumadocs-core/search/client";
import { FileTextIcon, HashIcon, SearchIcon, TextIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

const ICONS = { page: FileTextIcon, heading: HashIcon, text: TextIcon };

type SearchHit = {
  id: string;
  url: string;
  type: "page" | "heading" | "text";
  text: string;
};

type Content = Exclude<SearchResultItem, { type: "table" }>["hastContent"];
type Node = Content | Content["children"][number];

const textOf = (node: Node): string => {
  if ("children" in node) return node.children.map(textOf).join("");
  return "value" in node ? node.value : "";
};

const toHits = (items: SearchResultItem[]): SearchHit[] =>
  items
    .flatMap((item) => (item.type === "table" ? item.rows : [item]))
    .map(({ id, url, type, hastContent }) => ({
      id,
      url,
      type,
      text: textOf(hastContent),
    }));

type DocsSearchProps = {
  tree: Root;
};

function DocsSearch({ tree }: DocsSearchProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { search, onSearchChange, data, error } = useStaticSearch({
    delayMs: 0,
  });
  const highlight = useHighlightQuery(data?.query ?? "");
  const hint = useShortcutHint("mod+k");
  useShortcut("mod+k", () => setOpen(true), { description: "Search the docs" });

  const pages: SearchHit[] = flattenTree(tree.children).map(
    ({ name, url }) => ({
      id: url,
      url,
      type: "page",
      text: typeof name === "string" ? name : url,
    }),
  );
  const hits = search.trim() === "" ? pages : toHits(data?.items ?? []);

  return (
    <>
      <Button
        variant="secondary"
        aria-label="Search the docs"
        aria-keyshortcuts={hint.ariaKeyshortcuts}
        onClick={() => setOpen(true)}
        className="text-muted-foreground max-md:size-9 max-md:bg-transparent max-md:px-0 md:mr-2 md:w-52 md:justify-start md:pr-1.5"
      >
        <SearchIcon aria-hidden="true" className="size-4 max-md:size-4.5" />
        <span className="max-md:hidden">Search</span>
        <kbd
          aria-hidden="true"
          className="ml-auto rounded-full bg-background px-2 py-0.5 font-sans text-xs max-md:hidden"
        >
          {hint.text}
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search the docs"
        description="Type to find a page or a section."
        // Opened from the keyboard all day, so it doesn't animate.
        className="top-[12vh] duration-0 sm:max-w-xl"
      >
        <Command
          filter={false}
          query={search}
          onQueryChange={onSearchChange}
          onAction={(id) => {
            const hit = hits.find((item) => item.id === id);
            if (!hit) return;
            setOpen(false);
            onSearchChange("");
            router.push(hit.url);
          }}
        >
          <CommandInput placeholder="Search the docs" />
          <CommandEmpty className="text-muted-foreground">
            {error
              ? "Couldn't load the search. Check your connection."
              : "Nothing found. Try another word."}
          </CommandEmpty>
          <CommandList className="mt-1 max-h-[min(26rem,60dvh)]">
            <div key={data?.query} ref={highlight}>
              {hits.map(({ id, type, text }) => {
                const Icon = ICONS[type];
                return (
                  <CommandItem
                    key={id}
                    value={id}
                    label={text}
                    className={cn(
                      "min-h-9 px-2.5",
                      type === "page"
                        ? "font-medium"
                        : "ms-3 text-muted-foreground",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className="text-muted-foreground"
                    />
                    <span className="truncate">{text}</span>
                  </CommandItem>
                );
              })}
            </div>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

export default DocsSearch;
