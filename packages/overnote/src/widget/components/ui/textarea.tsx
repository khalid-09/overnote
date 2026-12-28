import { Textarea as TextareaPrimitive } from "@ui-sdk/solid/textarea";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

const textareaVariants = cva(
  // Safari on phones zooms the page into a field with text under 16px.
  "max-h-40 cursor-text resize-none text-[13px]/5 text-popover-foreground outline-hidden placeholder:text-placeholder pointer-coarse:text-base/5",
  {
    variants: {
      variant: {
        default:
          "block min-h-17 w-full rounded-lg border border-input bg-field px-2.5 py-2 transition-[border-color,box-shadow] duration-150 ease-out focus:border-ring/60 focus:ring-3 focus:ring-ring/20",
        ghost: "min-h-8 flex-1 bg-transparent px-2 py-1.5",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Textarea(
  props: Omit<ComponentProps<typeof TextareaPrimitive>, "class"> &
    VariantProps<typeof textareaVariants> & { class?: string },
) {
  return (
    <TextareaPrimitive
      autoResize
      class={cn(
        textareaVariants({ variant: props.variant, class: props.class }),
      )}
      {...omit(props, "class", "variant")}
    />
  );
}

export { Textarea, textareaVariants };
