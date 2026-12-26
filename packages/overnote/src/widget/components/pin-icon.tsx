import { Show } from "solid-js";
import { cn } from "../lib/utils";
import { COMMENT_PIN_PATH, PIN_SIZE, PIN_VIEW_BOX } from "../lib/comment";

type PinIconProps = {
  sent?: boolean;
  open?: boolean;
  resolved?: boolean;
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
              ? "stroke-brand/35"
              : "stroke-brand/20 opacity-0 group-hover:opacity-100",
            props.resolved &&
              (props.open ? "stroke-neutral-500/35" : "stroke-neutral-500/20"),
          )}
          stroke-width={props.open ? "11" : "8"}
          stroke-linejoin="round"
        />
        <g
          class="pointer-events-none fill-none opacity-0 group-focus-visible:opacity-100"
          stroke-linejoin="round"
        >
          <path d={COMMENT_PIN_PATH} class="stroke-ring" stroke-width="8" />
          <path d={COMMENT_PIN_PATH} class="stroke-white" stroke-width="5" />
        </g>
      </Show>
      <path
        d={COMMENT_PIN_PATH}
        class={cn(
          "stroke-white",
          props.sent ? "fill-brand" : "fill-neutral-950",
          props.resolved && "fill-neutral-500",
        )}
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </svg>
  );
}

export default PinIcon;
