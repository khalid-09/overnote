import { cn } from "../lib/cn";
import Toggle from "./ui/toggle";

// A click from a mouse counts its clicks in `detail`; one made by Space,
// Enter or assistive technology has a detail of 0.
function isKeyboardClick(event: Event | undefined): boolean {
  return event instanceof MouseEvent && event.detail === 0;
}

type CommentToggleProps = {
  commenting: boolean;
  // fromKeyboard: no mouse behind the change (a key press or assistive
  // technology), so it should not animate.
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
      <svg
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
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
      <span>{props.commenting ? "Commenting" : "Comment"}</span>
      <span
        class={cn(
          "inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] border px-1.25 font-mono text-[11px] leading-none",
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
