import { Button as ButtonPrimitive } from "@ui-sdk/solid/button";
import { cva, type VariantProps } from "class-variance-authority";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-xs transition-[background-color,color,scale] duration-150 ease-out select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-96 disabled:cursor-default motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        default:
          "bg-primary font-semibold text-primary-foreground enabled:hover:bg-primary/90 disabled:bg-disabled disabled:text-disabled-foreground",
        outline:
          "border-input font-medium text-subtle-foreground enabled:hover:bg-accent enabled:hover:text-white disabled:opacity-40",
        destructive:
          "bg-destructive font-semibold text-white enabled:hover:bg-destructive/90 disabled:opacity-40",
        ghost:
          "font-medium text-subtle-foreground enabled:hover:bg-accent enabled:hover:text-white disabled:opacity-40 aria-expanded:bg-accent aria-expanded:text-white",
      },
      size: {
        default: "h-7 px-3",
        lg: "h-9 px-4 text-[13px]",
        icon: "size-8",
        "icon-sm": "size-7",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button(
  props: Omit<ComponentProps<typeof ButtonPrimitive>, "class"> &
    VariantProps<typeof buttonVariants> & { class?: string },
) {
  return (
    <ButtonPrimitive
      data-variant={props.variant ?? "default"}
      data-size={props.size ?? "default"}
      class={cn(
        buttonVariants({
          variant: props.variant,
          size: props.size,
          class: props.class,
        }),
      )}
      {...omit(props, "class", "variant", "size")}
    />
  );
}

export { Button, buttonVariants };
