import { createEffect, createSignal, Show } from "solid-js";
import {
  anchorPoint,
  authorName,
  pinBox,
  pinPosition,
  replyCount,
  type Point,
} from "../lib/comment";
import { createPinSide } from "../lib/create-pin-side";
import { PIN_BUTTON_CLASS } from "../lib/constants";
import type { Anchor, Comment } from "../types";
import { autoUpdate } from "@floating-ui/dom";
import PersonAvatar from "./person-avatar";
import PinIcon from "./pin-icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

type CommentPinProps = {
  anchor: Anchor;
  /** Makes this a sent comment's pin, which opens it; without it, a draft. */
  comment?: Comment;
  onToggle?: () => void;
  open?: boolean;
};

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
  const pinSide = createPinSide();

  return (
    <Show when={point()}>
      {(at) => (
        <Show
          when={props.comment}
          fallback={
            <div
              aria-hidden="true"
              class="pointer-events-none fixed z-2147483646 size-7"
              style={pinPosition(at())}
            >
              <PinIcon />
            </div>
          }
        >
          {(comment) => (
            <Tooltip
              delay={150}
              open={previewing() && !props.open}
              onOpenChange={setPreviewing}
            >
              <TooltipTrigger
                aria-label={[
                  `Comment by ${authorName(comment())}: ${comment().body}`,
                  ...(comment().replies.length > 0
                    ? [replyCount(comment())]
                    : []),
                  ...(comment().resolvedAt ? ["resolved"] : []),
                ].join(", ")}
                aria-expanded={props.open ? "true" : "false"}
                onClick={() => props.onToggle?.()}
                // UI SDK checks document.activeElement for focus, which stops at
                // the shadow host, so keyboard focus opens the preview here.
                onFocus={({ currentTarget }) => {
                  if (currentTarget.matches(":focus-visible"))
                    setPreviewing(true);
                }}
                onBlur={() => setPreviewing(false)}
                class={PIN_BUTTON_CLASS}
                style={pinPosition(at())}
              >
                <PinIcon
                  sent
                  open={props.open ?? false}
                  resolved={comment().resolvedAt !== null}
                />
                <Show when={comment().replies.length > 0}>
                  <span
                    aria-hidden="true"
                    class="pointer-events-none absolute -top-1 h-4 min-w-4 rounded-full bg-white px-1 text-center font-sans text-[10px]/4 font-semibold text-blue-700 ring ring-black/8"
                    // Physical, like the pin: its round side is always the right.
                    style={{ left: "18px" }}
                  >
                    {comment().replies.length > 99
                      ? "99+"
                      : comment().replies.length}
                  </span>
                </Show>
              </TooltipTrigger>
              <TooltipContent
                anchor={box}
                side={pinSide()}
                sideOffset={10}
                class="gap-2 ps-1.5"
              >
                <PersonAvatar
                  size="sm"
                  id={comment().author?.id}
                  name={authorName(comment())}
                />
                <span class="truncate">{comment().body}</span>
              </TooltipContent>
            </Tooltip>
          )}
        </Show>
      )}
    </Show>
  );
}

export default CommentPin;
