import { cn } from "../lib/utils";
import { Kbd } from "./ui/kbd";

type CommentHintProps = {
  visible: boolean;
  /** The last click landed where a comment can't be pinned. */
  refused: boolean;
  instant: boolean;
};

function CommentHint(props: CommentHintProps) {
  return (
    <div
      class={cn(
        "flex h-8 cursor-default items-center rounded-full border border-border bg-popover font-sans text-xs font-medium whitespace-nowrap text-popover-foreground shadow-sm",
        "fixed inset-x-0 bottom-21 z-2147483647 mx-auto w-fit gap-2 ps-3 pe-2 transition-[opacity,translate,visibility] ease-out",
        props.visible
          ? "visible translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-1 opacity-0 motion-reduce:translate-y-0",
        props.instant ? "duration-0" : "duration-150",
      )}
    >
      <span role="status" class={cn(props.refused && "text-destructive-soft")}>
        {props.refused
          ? "Can't comment here. Try another spot."
          : "Click anywhere to leave a comment"}
      </span>
      <Kbd aria-hidden="true">Esc</Kbd>
    </div>
  );
}

export default CommentHint;
