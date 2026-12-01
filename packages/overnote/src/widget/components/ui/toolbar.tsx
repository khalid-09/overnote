import { Toolbar as ToolbarPrimitive } from "@ui-sdk/solid/toolbar";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

type ToolbarProps = Omit<ComponentProps<typeof ToolbarPrimitive>, "class"> & {
  class?: string;
};

function Toolbar(props: ToolbarProps) {
  return (
    <ToolbarPrimitive
      class={cn("flex items-center gap-1", props.class)}
      {...omit(props, "class")}
    />
  );
}

export default Toolbar;
