import {
  Menu as MenuPrimitive,
  MenuContent as MenuContentPrimitive,
  MenuGroup as MenuGroupPrimitive,
  MenuGroupLabel as MenuGroupLabelPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
} from "@ui-sdk/solid/menu";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function DropdownMenu(props: ComponentProps<typeof MenuPrimitive>) {
  return <MenuPrimitive {...props} />;
}

function DropdownMenuTrigger(
  props: ComponentProps<typeof MenuTriggerPrimitive>,
) {
  return <MenuTriggerPrimitive {...props} />;
}

function DropdownMenuContent(
  props: Omit<ComponentProps<typeof MenuContentPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <MenuContentPrimitive
      side="bottom"
      align="end"
      sideOffset={6}
      class={cn(
        "w-44 cursor-default rounded-lg border border-border bg-popover p-1 font-sans shadow-md outline-hidden",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

function DropdownMenuGroup(props: ComponentProps<typeof MenuGroupPrimitive>) {
  return <MenuGroupPrimitive {...props} />;
}

function DropdownMenuLabel(
  props: Omit<ComponentProps<typeof MenuGroupLabelPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <MenuGroupLabelPrimitive
      class={cn("px-2 pbs-1.5 pbe-2", props.class)}
      {...omit(props, "class")}
    />
  );
}

function DropdownMenuItem(
  props: Omit<ComponentProps<typeof MenuItemPrimitive>, "class"> & {
    class?: string;
    variant?: "default" | "destructive";
  },
) {
  return (
    <MenuItemPrimitive
      data-variant={props.variant ?? "default"}
      class={cn(
        "flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] font-medium text-foreground outline-hidden data-highlighted:bg-accent data-highlighted:text-white data-[variant=destructive]:text-destructive-soft",
        props.class,
      )}
      {...omit(props, "class", "variant")}
    />
  );
}

function DropdownMenuSeparator(
  props: Omit<ComponentProps<typeof MenuSeparatorPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <MenuSeparatorPrimitive
      class={cn("my-1 h-px bg-separator", props.class)}
      {...omit(props, "class")}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
};
