"use client";

import type { Root } from "fumadocs-core/page-tree";
import { MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import DocsNav from "@/components/docs/docs-nav";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

type DocsMenuProps = {
  tree: Root;
};

function DocsMenu({ tree }: DocsMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen} swipeDirection="left">
      <DrawerTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Docs menu"
            className="-ms-2.5 me-1 size-9 text-muted-foreground lg:hidden"
          />
        }
      >
        <MenuIcon className="size-5" strokeWidth={1.8} />
      </DrawerTrigger>
      <DrawerContent
        initialFocus="content"
        className="m-2 border shadow-xl data-[swipe-axis=x]:h-[calc(100dvh-1rem)] data-[swipe-axis=x]:w-72 data-[swipe-axis=x]:max-w-[calc(100vw-4rem)] data-[swipe-direction=left]:rounded-2xl"
      >
        <div className="flex h-13 shrink-0 items-center justify-between border-b ps-5 pe-2.5">
          <DrawerTitle>Docs</DrawerTitle>
          <DrawerClose
            render={<Button variant="ghost" size="icon" aria-label="Close" />}
          >
            <XIcon />
          </DrawerClose>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4">
          <DocsNav tree={tree} onPick={() => setOpen(false)} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default DocsMenu;
