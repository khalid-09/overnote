import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import { createEffect, createSignal, Show } from "solid-js";
import { type Anchor, anchorPoint, pinBox, type Point } from "../lib/comment";
import { autoUpdate } from "@floating-ui/dom";
import { PIN_TIP } from "../lib/comment";
import PinIcon from "./pin-icon";

type CommentPinProps = {
  anchor: Anchor;
  /** Makes this a sent comment's pin, which opens it; without it, a draft. */
  onToggle?: () => void;
  open?: boolean;
  /** The comment's text, previewed on hover and keyboard focus. */
  body?: string;
};

// Client coordinates are physical, so this stays left/top in RTL.
const position = (at: Point) => ({
  left: "0",
  top: "0",
  translate: `${at.x - PIN_TIP}px ${at.y - PIN_TIP}px`,
});

function CommentPin(props: CommentPinProps) {
  const [point, setPoint] = createSignal<Point>();
  const [previewing, setPreviewing] = createSignal(false);

  createEffect(
    () => props.anchor,
    (anchor) =>
      autoUpdate(anchor.element, null, () => setPoint(anchorPoint(anchor))),
  );

  // The unscaled box, so the preview doesn't shift as the hovered pin grows.
  const box = pinBox(() => props.anchor);

  return (
    <Show when={point()}>
      {(at) => (
        <Show
          when={props.onToggle}
          fallback={
            <div
              aria-hidden="true"
              class="pointer-events-none fixed z-2147483646 size-7"
              style={position(at())}
            >
              <PinIcon />
            </div>
          }
        >
          <Tooltip
            delay={150}
            open={previewing() && !props.open}
            onOpenChange={setPreviewing}
          >
            <TooltipTrigger
              aria-label={`Comment: ${props.body}`}
              aria-expanded={props.open ? "true" : "false"}
              onClick={() => props.onToggle?.()}
              // UI SDK checks document.activeElement for focus, which stops at
              // the shadow host, so keyboard focus opens the preview here.
              onFocus={({ currentTarget }) => {
                if (currentTarget.matches(":focus-visible"))
                  setPreviewing(true);
              }}
              onBlur={() => setPreviewing(false)}
              // Grows from the tip, so the pin keeps pointing at the same spot.
              class="group fixed z-2147483646 block size-7 origin-[2.5px_2.5px] cursor-pointer outline-hidden transition-[scale] duration-150 ease-out hover:scale-108 motion-reduce:transition-none"
              style={position(at())}
            >
              <PinIcon sent open={props.open ?? false} />
            </TooltipTrigger>
            <TooltipContent
              anchor={box}
              side="right"
              sideOffset={10}
              class="flex h-8 max-w-67.5 cursor-default items-center rounded-full border border-white/10 bg-[#171717] px-3 font-sans text-xs font-medium whitespace-nowrap text-white/92 shadow-[0_8px_24px_rgb(0_0_0/0.16)] transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:opacity-0"
            >
              <span class="truncate">{props.body}</span>
            </TooltipContent>
          </Tooltip>
        </Show>
      )}
    </Show>
  );
}

export default CommentPin;
