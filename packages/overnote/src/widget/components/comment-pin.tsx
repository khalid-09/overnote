import { Dynamic } from "@solidjs/web";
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
  /** Makes this a sent comment's pin, which opens it; without it, a draft. */
  onToggle?: () => void;
  open?: boolean;
  label?: string;
};

function CommentPin(props: CommentPinProps) {
  const [point, setPoint] = createSignal<Point>();
  const sent = () => props.onToggle !== undefined;

  createEffect(
    () => props.anchor,
    (anchor) =>
      autoUpdate(anchor.element, null, () => setPoint(anchorPoint(anchor))),
  );

  return (
    <Show when={point()}>
      {(at) => (
        <Dynamic
          component={sent() ? "button" : "div"}
          type={sent() ? "button" : undefined}
          aria-label={props.label}
          aria-expanded={sent() ? (props.open ? "true" : "false") : undefined}
          aria-hidden={sent() ? undefined : "true"}
          onClick={() => props.onToggle?.()}
          class={cn(
            "fixed z-2147483646 block size-7",
            // Grows from the tip, so the pin keeps pointing at the same spot.
            sent()
              ? "group origin-[2.5px_2.5px] cursor-pointer outline-hidden transition-[scale] duration-150 ease-out hover:scale-108 motion-reduce:transition-none"
              : "pointer-events-none",
          )}
          // Client coordinates are physical, so this stays left/top in RTL.
          style={{
            left: "0",
            top: "0",
            translate: `${at().x - PIN_TIP}px ${at().y - PIN_TIP}px`,
          }}
        >
          <svg
            aria-hidden="true"
            class="block overflow-visible drop-shadow-[0_0.75px_0.9px_rgb(0_0_0/0.35)]"
            width={PIN_SIZE}
            height={PIN_SIZE}
            viewBox={PIN_VIEW_BOX}
          >
            <Show when={sent()}>
              <path
                d={COMMENT_PIN_PATH}
                class={cn(
                  "pointer-events-none fill-none transition-opacity duration-150 ease-out",
                  props.open
                    ? "stroke-accent/35"
                    : "stroke-accent/20 opacity-0 group-hover:opacity-100",
                )}
                stroke-width={props.open ? "11" : "8"}
                stroke-linejoin="round"
              />
              {/* The keyboard focus ring follows the pin's shape: blue, then a white gap. */}
              <g
                class="pointer-events-none fill-none opacity-0 group-focus-visible:opacity-100"
                stroke-linejoin="round"
              >
                <path
                  d={COMMENT_PIN_PATH}
                  class="stroke-focus"
                  stroke-width="8"
                />
                <path
                  d={COMMENT_PIN_PATH}
                  class="stroke-white"
                  stroke-width="5"
                />
              </g>
            </Show>
            <path
              d={COMMENT_PIN_PATH}
              class={cn(
                "stroke-white",
                sent() ? "fill-accent" : "fill-neutral-950",
              )}
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
        </Dynamic>
      )}
    </Show>
  );
}

export default CommentPin;
