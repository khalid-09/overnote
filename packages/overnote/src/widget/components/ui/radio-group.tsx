import {
  Radio as RadioPrimitive,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator as RadioIndicatorPrimitive,
} from "@ui-sdk/solid/radio";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function RadioGroup<T extends string>(
  props: Omit<ComponentProps<typeof RadioGroupPrimitive<T>>, "class"> & {
    class?: string;
  },
) {
  return (
    <RadioGroupPrimitive<T>
      class={cn("flex flex-col gap-1.5", props.class)}
      {...omit(props, "class")}
    />
  );
}

function RadioGroupItem(
  props: Omit<ComponentProps<typeof RadioPrimitive>, "class" | "children"> & {
    class?: string;
  },
) {
  return (
    <RadioPrimitive
      class={cn(
        "flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-placeholder bg-transparent p-0 outline-hidden data-checked:border-primary data-checked:bg-primary",
        props.class,
      )}
      {...omit(props, "class")}
    >
      <RadioIndicatorPrimitive class="size-1.5 rounded-full bg-primary-foreground" />
    </RadioPrimitive>
  );
}

export { RadioGroup, RadioGroupItem };
