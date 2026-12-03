import { Popover, PopoverContent } from "@ui-sdk/solid/popover";
import { createMemo, createSignal, Show } from "solid-js";
import { pinBox } from "../lib/anchor";
import type { Comment } from "../lib/comment";
import { timeAgo } from "../lib/time-ago";
import { cn, PANEL_CLASS } from "../lib/utils";
import CommentMenu from "./comment-menu";
import DeleteConfirm from "./delete-confirm";

type CommentThreadProps = {
  /** The comment to show; undefined closes the card. */
  comment: Comment | undefined;
  onClose: () => void;
  onDelete: (id: string) => void;
};

type Shown = { comment: Comment; age: string };

function CommentThread(props: CommentThreadProps) {
  // Holds on to the last comment so the card keeps its text while animating out.
  const shown = createMemo<Shown | undefined>((last) => {
    const { comment } = props;
    return comment ? { comment, age: timeAgo(comment.createdAt) } : last;
  });

  // Holds the id, so another comment never opens already asking.
  const [confirming, setConfirming] = createSignal<string>();

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.comment?.anchor);

  return (
    <Popover
      open={props.comment !== undefined}
      onOpenChangeComplete={(open) => {
        if (!open) setConfirming(undefined);
      }}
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
        // The card itself, so opening it doesn't single out the menu button.
        initialFocus="content"
        side="right"
        align="start"
        sideOffset={8}
        aria-label="Comment"
        class={cn(PANEL_CLASS, "w-85 px-4 py-3.5")}
      >
        <Show when={shown()}>
          {(current) => (
            <>
              <div class="flex h-7 items-center justify-between gap-2">
                <p class="text-xs/5 text-white/62">{current().age}</p>
                <Show when={confirming() !== current().comment.id}>
                  <div class="-me-1.5">
                    <CommentMenu
                      onDelete={() => setConfirming(current().comment.id)}
                    />
                  </div>
                </Show>
              </div>
              <Show
                when={confirming() === current().comment.id}
                fallback={
                  <p class="mbs-2 max-h-60 overflow-y-auto text-[13px]/5 wrap-break-word whitespace-pre-wrap text-white/86">
                    {current().comment.body}
                  </p>
                }
              >
                <DeleteConfirm
                  onCancel={() => setConfirming(undefined)}
                  onConfirm={() => props.onDelete(current().comment.id)}
                />
              </Show>
            </>
          )}
        </Show>
      </PopoverContent>
    </Popover>
  );
}

export default CommentThread;
