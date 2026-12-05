import { COMMENT_PIN_PATH } from "../../lib/comment";
import type { IconProps } from "../../types";
import { cn } from "../../lib/utils";

function CommentIcon(props: IconProps) {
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
      <path d={COMMENT_PIN_PATH} />
    </svg>
  );
}

export default CommentIcon;
