import { COMMENT_PIN_PATH } from "../lib/comment";
import { cn } from "../lib/utils";
import Toggle from "./ui/toggle";

// Clicks from Space, Enter or assistive technology have a `detail` of 0.
const isKeyboardClick = (event: Event | undefined): boolean =>
  event instanceof MouseEvent && event.detail === 0;

type CommentToggleProps = {
  commenting: boolean;
  instant: boolean;
  onCommentingChange: (commenting: boolean, fromKeyboard: boolean) => void;
};

function CommentToggle(props: CommentToggleProps) {
  return (
    <Toggle
      pressed={props.commenting}
      aria-keyshortcuts={props.commenting ? "Escape" : "C"}
      onPressedChange={(pressed, details) =>
        props.onCommentingChange(pressed, isKeyboardClick(details.event))
      }
    >
      {/* A speech bubble at rest; turns into the cursor's pin while commenting. */}
      <svg
        class={cn(
          "transition-[rotate] ease-out motion-reduce:transition-none",
          props.commenting ? "rotate-0" : "-rotate-90",
          props.instant ? "duration-0" : "duration-150",
        )}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d={COMMENT_PIN_PATH} />
      </svg>
      <span>{props.commenting ? "Commenting" : "Comment"}</span>
      <span
        class={cn(
          "inline-flex h-5 min-w-5 items-center justify-center rounded-md border px-1.25 font-mono text-[11px] leading-none",
          props.commenting
            ? "border-white/32 text-white/86"
            : "border-white/14 text-white/62",
        )}
        aria-hidden="true"
      >
        {props.commenting ? "Esc" : "C"}
      </span>
    </Toggle>
  );
}

export default CommentToggle;
