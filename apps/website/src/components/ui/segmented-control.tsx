"use client";

import * as React from "react";
import * as SegmentedControlPrimitive from "@ui-sdk/react/segmented-control";
import { cn } from "cn";

function SegmentedControl({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof SegmentedControlPrimitive.SegmentedControl>,
  "children"
> & { children?: React.ReactNode }) {
  return (
    <SegmentedControlPrimitive.SegmentedControl
      className={cn(
        "relative isolate inline-flex rounded-full bg-secondary p-0.75",
        className,
      )}
      {...props}
    >
      <SegmentedControlPrimitive.SegmentedControlIndicator className="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-full bg-background shadow-sm transition-[left,width] duration-250 ease-out-strong not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none dark:bg-white/14" />
      {children}
    </SegmentedControlPrimitive.SegmentedControl>
  );
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<
  typeof SegmentedControlPrimitive.SegmentedControlItem
>) {
  return (
    <SegmentedControlPrimitive.SegmentedControlItem
      className={cn(
        "h-8 flex-1 rounded-full px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground select-none hover:text-foreground data-checked:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { SegmentedControl, SegmentedControlItem };
