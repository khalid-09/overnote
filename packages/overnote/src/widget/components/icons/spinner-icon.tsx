import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function SpinnerIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.25"
      stroke-linecap="round"
      {...props}
      class={cn(
        "size-4 shrink-0 animate-spin motion-reduce:animate-none",
        props.class,
      )}
    >
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </svg>
  );
}

export default SpinnerIcon;
