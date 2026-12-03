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
          class={cn(
            "fixed z-2147483646 overflow-visible drop-shadow-[0_0.75px_0.9px_rgb(0_0_0/0.35)]",
            // Grows from the tip, so the pin keeps pointing at the same spot.
            props.sent
              ? "group origin-[2.5px_2.5px] cursor-pointer transition-[scale] duration-150 ease-out hover:scale-108 motion-reduce:transition-none"
              : "pointer-events-none",
          )}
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
          <Show when={props.sent}>
            <path
              d={COMMENT_PIN_PATH}
              class="pointer-events-none fill-none stroke-accent/20 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100"
              stroke-width="8"
              stroke-linejoin="round"
            />
          </Show>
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
