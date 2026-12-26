import type { JSX } from "@solidjs/web";
import {
  Popover as PopoverPrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/solid/popover";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Popover(props: ComponentProps<typeof PopoverPrimitive>) {
  return <PopoverPrimitive {...props} />;
}

function PopoverTrigger(props: ComponentProps<typeof PopoverTriggerPrimitive>) {
  return <PopoverTriggerPrimitive {...props} />;
}

function PopoverContent(
  props: Omit<ComponentProps<typeof PopoverContentPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PopoverContentPrimitive
      side="right"
      align="start"
      sideOffset={8}
      class={cn(
        "origin-(--transform-origin) cursor-default rounded-2xl border border-border bg-popover font-sans text-popover-foreground shadow-lg outline-hidden transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:scale-100",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

function PopoverTitle(
  props: Omit<ComponentProps<typeof PopoverTitlePrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PopoverTitlePrimitive
      class={cn("text-[13px]/5 font-semibold", props.class)}
      {...omit(props, "class")}
    />
  );
}

function PopoverDescription(
  props: Omit<ComponentProps<typeof PopoverDescriptionPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <PopoverDescriptionPrimitive
      class={cn("mbs-0.5 text-xs/4.5 text-muted-foreground", props.class)}
      {...omit(props, "class")}
    />
  );
}

function PopoverFooter(
  props: Omit<JSX.IntrinsicElements["div"], "class"> & { class?: string },
) {
  return (
    <div
      data-slot="popover-footer"
      class={cn("mbs-3 flex justify-end gap-2", props.class)}
      {...omit(props, "class")}
    />
  );
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverTitle,
  PopoverTrigger,
};
