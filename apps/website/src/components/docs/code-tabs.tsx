"use client";

import { TabsIndicator } from "@ui-sdk/react/tabs";
import { useRef } from "react";
import CopyButton from "@/components/copy-button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePackageManager } from "@/hooks/use-package-manager";

const NAMES = ["npm", "pnpm", "yarn", "bun"];

type CodeTabsProps = {
  children?: React.ReactNode;
};

function CodeTabs({ children }: CodeTabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = usePackageManager();

  return (
    <Tabs
      ref={ref}
      value={current}
      onValueChange={(name) => setCurrent(String(name))}
      className="gap-0 overflow-hidden rounded-2xl bg-neutral-900 text-white inset-ring inset-ring-white/10"
    >
      <div className="flex min-h-11 items-center justify-between border-b border-white/8 ps-2.5 pe-2">
        <TabsList
          variant="line"
          aria-label="Package manager"
          className="relative gap-0 p-0 group-data-horizontal/tabs:h-11"
        >
          {NAMES.map((name) => (
            <TabsTrigger
              key={name}
              value={name}
              className="h-full rounded-none border-0 px-2.5 text-xs text-white/62 after:hidden hover:text-white focus-visible:ring-inset aria-selected:text-white dark:text-white/62 dark:hover:text-white dark:aria-selected:text-white"
            >
              {name}
            </TabsTrigger>
          ))}
          <TabsIndicator className="absolute -bottom-px left-(--active-tab-left) h-px w-(--active-tab-width) bg-white transition-[left,width] duration-250 ease-out-strong not-data-visible:hidden motion-reduce:transition-none" />
        </TabsList>
        <CopyButton
          getText={() =>
            ref.current?.querySelector("[data-selected] pre")?.textContent ?? ""
          }
        />
      </div>
      {children}
    </Tabs>
  );
}

export default CodeTabs;
