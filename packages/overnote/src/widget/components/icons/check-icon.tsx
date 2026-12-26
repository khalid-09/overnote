import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function CheckIcon(props: IconProps) {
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default CheckIcon;
