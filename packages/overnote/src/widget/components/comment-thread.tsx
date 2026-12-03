import { Popover, PopoverContent } from "@ui-sdk/solid/popover";
import { createMemo, Show } from "solid-js";
import { pinBox } from "../lib/anchor";
import type { Comment } from "../lib/comment";
import { timeAgo } from "../lib/time-ago";
import { cn, PANEL_CLASS } from "../lib/utils";

type CommentThreadProps = {
  /** The comment to show; undefined closes the card. */
  comment: Comment | undefined;
  onClose: () => void;
};

type Shown = { comment: Comment; age: string };

function CommentThread(props: CommentThreadProps) {
  // Holds on to the last comment so the card keeps its text while animating out.
  const shown = createMemo<Shown | undefined>((last) => {
    const { comment } = props;
    return comment ? { comment, age: timeAgo(comment.createdAt) } : last;
  });

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.comment?.anchor);

  return (
    <Popover
      open={props.comment !== undefined}
      onOpenChange={(open, { reason }) => {
        // Pins and page clicks are handled by the toolbar. Closing here too
        // would make a press on the open pin close the card and reopen it.
        if (open || reason === "outside-press" || reason === "focus-out")
          return;
        props.onClose();
      }}
    >
      <PopoverContent
        anchor={pin}
        side="right"
        align="start"
        sideOffset={8}
        aria-label="Comment"
        class={cn(PANEL_CLASS, "w-85 px-4 py-3.5")}
      >
        <Show when={shown()}>
          {(current) => (
            <>
              <p class="text-xs/5 text-white/62">{current().age}</p>
              <p class="mbs-1 max-h-60 overflow-y-auto text-[13px]/5 wrap-break-word whitespace-pre-wrap text-white/86">
                {current().comment.body}
              </p>
            </>
          )}
        </Show>
      </PopoverContent>
    </Popover>
  );
}

export default CommentThread;
