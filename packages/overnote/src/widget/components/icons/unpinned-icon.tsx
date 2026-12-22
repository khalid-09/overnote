import { COMMENT_PIN_PATH, PIN_VIEW_BOX } from "../../lib/comment";
import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function UnpinnedIcon(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox={PIN_VIEW_BOX}
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      // Eight dashes around the outline, one of them centred on the corner.
      stroke-dasharray="3.4 4.15"
      stroke-dashoffset="1.7"
      {...props}
      class={cn("size-4 shrink-0 overflow-visible", props.class)}
    >
      <path d={COMMENT_PIN_PATH} />
    </svg>
  );
}

export default UnpinnedIcon;
