import {
  COMMENT_PIN_PATH,
  PIN_SIZE,
  PIN_TIP,
  PIN_VIEW_BOX,
} from "../lib/utils";

type CommentPinProps = {
  x: number;
  y: number;
};

function CommentPin(props: CommentPinProps) {
  return (
    <svg
      aria-hidden="true"
      class="pointer-events-none fixed z-2147483646 drop-shadow-[0_0.75px_0.9px_rgb(0_0_0/0.35)]"
      width={PIN_SIZE}
      height={PIN_SIZE}
      viewBox={PIN_VIEW_BOX}
      style={{ left: `${props.x - PIN_TIP}px`, top: `${props.y - PIN_TIP}px` }}
    >
      <path
        d={COMMENT_PIN_PATH}
        fill="#0a0a0a"
        stroke="#fff"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </svg>
  );
}

export default CommentPin;
