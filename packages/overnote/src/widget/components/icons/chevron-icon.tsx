import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function ChevronIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
      class={cn("size-4 shrink-0", props.class)}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export default ChevronIcon;
