import { Input as InputPrimitive } from "@ui-sdk/solid/input";
import { cva } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

// scheme-dark keeps the browser's autofill colour dark too. Safari on phones
// zooms the page into a field with text under 16px.
const inputVariants = cva(
  "block h-9 w-full cursor-text rounded-lg border border-input bg-field px-2.5 text-[13px]/5 text-popover-foreground scheme-dark outline-hidden transition-[border-color,box-shadow] duration-150 ease-out focus:border-ring/60 focus:ring-3 focus:ring-ring/20 aria-invalid:border-destructive-soft pointer-coarse:text-base/5",
);

function Input(
  props: Omit<ComponentProps<typeof InputPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <InputPrimitive
      class={cn(inputVariants({ class: props.class }))}
      {...omit(props, "class")}
    />
  );
}

export { Input, inputVariants };
