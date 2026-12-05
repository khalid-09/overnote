import { Show } from "solid-js";
import { COMMENT_PIN_PATH, PIN_SIZE, PIN_VIEW_BOX } from "../lib/comment";
import { cn } from "../lib/utils";

type PinIconProps = {
  /** In the accent colour, with hover and focus states; otherwise a draft. */
  sent?: boolean;
  open?: boolean;
};

function PinIcon(props: PinIconProps) {
  return (
    <svg
      aria-hidden="true"
      class="block overflow-visible drop-shadow-[0_0.75px_0.9px_rgb(0_0_0/0.35)]"
      width={PIN_SIZE}
      height={PIN_SIZE}
      viewBox={PIN_VIEW_BOX}
    >
      <Show when={props.sent}>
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
          <path d={COMMENT_PIN_PATH} class="stroke-focus" stroke-width="8" />
          <path d={COMMENT_PIN_PATH} class="stroke-white" stroke-width="5" />
        </g>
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
  );
}

export default PinIcon;
