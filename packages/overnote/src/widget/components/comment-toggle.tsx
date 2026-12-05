import { cn } from "../lib/utils";
import CommentIcon from "./icons/comment-icon";
import { Kbd } from "./ui/kbd";
import { Toggle } from "./ui/toggle";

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
      <CommentIcon
        class={cn(
          "transition-[rotate] ease-out motion-reduce:transition-none",
          props.commenting ? "rotate-0" : "-rotate-90",
          props.instant ? "duration-0" : "duration-150",
        )}
      />
      <span>{props.commenting ? "Commenting" : "Comment"}</span>
      <Kbd aria-hidden="true" variant={props.commenting ? "brand" : "default"}>
        {props.commenting ? "Esc" : "C"}
      </Kbd>
    </Toggle>
  );
}

export default CommentToggle;
