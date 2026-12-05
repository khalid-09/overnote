import {
  Tooltip as TooltipPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
} from "@ui-sdk/solid/tooltip";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Tooltip(props: ComponentProps<typeof TooltipPrimitive>) {
  return <TooltipPrimitive {...props} />;
}

function TooltipTrigger(props: ComponentProps<typeof TooltipTriggerPrimitive>) {
  return <TooltipTriggerPrimitive {...props} />;
}

function TooltipContent(
  props: Omit<ComponentProps<typeof TooltipContentPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <TooltipContentPrimitive
      class={cn(
        "flex h-8 cursor-default items-center rounded-full border border-border bg-popover font-sans text-xs font-medium whitespace-nowrap text-popover-foreground shadow-sm",
        "max-w-67.5 px-3 transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:opacity-0",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

export { Tooltip, TooltipContent, TooltipTrigger };
