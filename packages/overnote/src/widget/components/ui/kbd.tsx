import type { JSX } from "@solidjs/web";
import { cva, type VariantProps } from "class-variance-authority";
import { omit } from "solid-js";
import { cn } from "../../lib/utils";

const kbdVariants = cva(
  "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center rounded-sm border px-1.25 font-mono text-[11px] leading-none select-none",
  {
    variants: {
      variant: {
        default: "border-input text-muted-foreground",
        brand: "border-white/32 text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Kbd(
  props: Omit<JSX.IntrinsicElements["kbd"], "class"> &
    VariantProps<typeof kbdVariants> & { class?: string },
) {
  return (
    <kbd
      data-slot="kbd"
      class={cn(kbdVariants({ variant: props.variant, class: props.class }))}
      {...omit(props, "class", "variant")}
    />
  );
}

export { Kbd, kbdVariants };
