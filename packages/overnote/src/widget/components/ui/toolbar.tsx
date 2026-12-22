import {
  Toolbar as ToolbarPrimitive,
  ToolbarButton as ToolbarButtonPrimitive,
  ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@ui-sdk/solid/toolbar";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

type ToolbarProps = Omit<ComponentProps<typeof ToolbarPrimitive>, "class"> & {
  class?: string;
};

function Toolbar(props: ToolbarProps) {
  return (
    <ToolbarPrimitive
      class={cn(
        "flex w-fit cursor-default items-center gap-1 rounded-full border border-border bg-[rgb(10_10_10/0.92)] p-1 font-sans shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] backdrop-blur-md",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

function ToolbarButton(props: ComponentProps<typeof ToolbarButtonPrimitive>) {
  return <ToolbarButtonPrimitive {...props} />;
}

function ToolbarSeparator(
  props: Omit<ComponentProps<typeof ToolbarSeparatorPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <ToolbarSeparatorPrimitive
      class={cn("h-4.5 w-px bg-input", props.class)}
      {...omit(props, "class")}
    />
  );
}

export { Toolbar, ToolbarButton, ToolbarSeparator };
