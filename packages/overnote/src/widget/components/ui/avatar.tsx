import {
  Avatar as AvatarPrimitive,
  AvatarFallback as AvatarFallbackPrimitive,
} from "@ui-sdk/solid/avatar";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Avatar(
  props: Omit<ComponentProps<typeof AvatarPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <AvatarPrimitive
      class={cn("flex size-6 shrink-0 rounded-full", props.class)}
      {...omit(props, "class")}
    />
  );
}

function AvatarFallback(
  props: Omit<ComponentProps<typeof AvatarFallbackPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <AvatarFallbackPrimitive
      class={cn(
        "flex size-full items-center justify-center rounded-full bg-avatar text-[10px] font-semibold text-white",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

export { Avatar, AvatarFallback };
