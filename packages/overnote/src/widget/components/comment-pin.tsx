import { createEffect, createSignal, Show } from "solid-js";
import { type Anchor, anchorPoint, type Point } from "../lib/anchor";
import { autoUpdate } from "@floating-ui/dom";
import {
  cn,
  COMMENT_PIN_PATH,
  PIN_SIZE,
  PIN_TIP,
  PIN_VIEW_BOX,
} from "../lib/utils";

type CommentPinProps = {
  anchor: Anchor;
  /** A sent comment's pin, in the accent colour; a draft matches the cursor. */
  sent?: boolean;
};

function CommentPin(props: CommentPinProps) {
  const [point, setPoint] = createSignal<Point>();

  createEffect(
    () => props.anchor,
    (anchor) =>
      autoUpdate(anchor.element, null, () => setPoint(anchorPoint(anchor))),
  );

  return (
    <Show when={point()}>
      {(at) => (
        <svg
          aria-hidden="true"
          class="pointer-events-none fixed z-2147483646 drop-shadow-[0_0.75px_0.9px_rgb(0_0_0/0.35)]"
          width={PIN_SIZE}
          height={PIN_SIZE}
          viewBox={PIN_VIEW_BOX}
          // Client coordinates are physical, so this stays left/top in RTL.
          style={{
            left: "0",
            top: "0",
            translate: `${at().x - PIN_TIP}px ${at().y - PIN_TIP}px`,
          }}
        >
          <path
            d={COMMENT_PIN_PATH}
            class={cn(
              "stroke-white",
              props.sent ? "fill-accent" : "fill-neutral-950",
            )}
            stroke-width="1.5"
            stroke-linejoin="round"
          />
        </svg>
      )}
    </Show>
  );
}

export default CommentPin;
