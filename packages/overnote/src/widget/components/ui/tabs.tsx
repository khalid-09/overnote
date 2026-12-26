import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsPanel as TabsPanelPrimitive,
  TabsTab as TabsTabPrimitive,
} from "@ui-sdk/solid/tabs";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Tabs<T extends string>(
  props: ComponentProps<typeof TabsPrimitive<T>>,
) {
  return <TabsPrimitive<T> {...props} />;
}

function TabsList(
  props: Omit<ComponentProps<typeof TabsListPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <TabsListPrimitive
      class={cn("flex gap-1", props.class)}
      {...omit(props, "class")}
    />
  );
}

function TabsTab(
  props: Omit<ComponentProps<typeof TabsTabPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <TabsTabPrimitive
      class={cn(
        "flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out select-none hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-selected:bg-accent data-selected:text-white",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

function TabsPanel(props: ComponentProps<typeof TabsPanelPrimitive>) {
  return <TabsPanelPrimitive {...props} />;
}

export { Tabs, TabsList, TabsPanel, TabsTab };
