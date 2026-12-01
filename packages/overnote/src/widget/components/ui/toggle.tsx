import { Toggle as TogglePrimitive } from "@ui-sdk/solid/toggle";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

type ToggleProps = Omit<ComponentProps<typeof TogglePrimitive>, "class"> & {
  class?: string;
};

// The pressed look comes from the data-pressed attribute UI SDK sets, so it
// can never drift from aria-pressed.
function Toggle(props: ToggleProps) {
  return (
    <TogglePrimitive
      class={cn(
        "flex h-9 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent py-0 ps-3 pe-2 text-[13px] leading-none font-medium text-white/86 transition-[background-color,color,scale] duration-150 ease-out select-none [-webkit-tap-highlight-color:transparent] hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-96 data-pressed:bg-accent data-pressed:text-white data-pressed:shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] motion-reduce:transition-colors motion-reduce:active:scale-100",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

export default Toggle;
