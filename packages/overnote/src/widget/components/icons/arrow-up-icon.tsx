import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function ArrowUpIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.25"
      stroke-linecap="round"
      stroke-linejoin="round"
      {...props}
      class={cn("size-4 shrink-0", props.class)}
    >
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}

export default ArrowUpIcon;
