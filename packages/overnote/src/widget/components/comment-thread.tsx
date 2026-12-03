import { Popover, PopoverContent } from "@ui-sdk/solid/popover";
import {
  createEffect,
  createMemo,
  createSignal,
  Match,
  Show,
  Switch,
} from "solid-js";
import { pinBox } from "../lib/anchor";
import type { Comment } from "../lib/comment";
import { timeAgo } from "../lib/time-ago";
import { cn, PANEL_CLASS } from "../lib/utils";
import CommentMenu from "./comment-menu";
import DeleteConfirm from "./delete-confirm";
import EditForm from "./edit-form";

type CommentThreadProps = {
  /** The comment to show; undefined closes the card. */
  comment: Comment | undefined;
  onClose: () => void;
  onEdit: (id: string, body: string) => void;
  onDelete: (id: string) => void;
};

type Shown = { comment: Comment; age: string };

type Mode = "view" | "edit" | "delete";

function CommentThread(props: CommentThreadProps) {
  // Holds on to the last comment so the card keeps its text while animating out.
  const shown = createMemo<Shown | undefined>((last) => {
    const { comment } = props;
    return comment ? { comment, age: timeAgo(comment.createdAt) } : last;
  });

  const [mode, setMode] = createSignal<Mode>("view");

  // Every comment opens on its text, whatever the last one was left doing.
  createEffect(
    () => props.comment?.id,
    () => {
      setMode("view");
    },
  );

  const time = ({ comment, age }: Shown): string => {
    if (mode() === "edit") return "Editing";
    return comment.editedAt ? `${age} · Edited` : age;
  };

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.comment?.anchor);

  return (
    <Popover
      open={props.comment !== undefined}
      onOpenChange={(open, { reason }) => {
        // Pins and page clicks are handled by the toolbar. Closing here too
        // would make a press on the open pin close the card and reopen it.
        if (open || reason === "outside-press" || reason === "focus-out") {
          return;
        }
        if (reason === "escape-key" && mode() === "edit") setMode("view");
        else props.onClose();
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
        class={cn(PANEL_CLASS, "w-85 px-4 py-3.5 outline-hidden")}
      >
        <Show when={shown()}>
          {(current) => (
            <>
              <div class="flex h-7 items-center justify-between gap-2">
                <p class="text-xs/5 text-white/62">{time(current())}</p>
                <Show when={mode() === "view"}>
                  <div class="-me-1.5">
                    <CommentMenu
                      onEdit={() => setMode("edit")}
                      onDelete={() => setMode("delete")}
                    />
                  </div>
                </Show>
              </div>
              <Switch
                fallback={
                  <p class="mbs-2 max-h-60 overflow-y-auto text-[13px]/5 wrap-break-word whitespace-pre-wrap text-white/86">
                    {current().comment.body}
                  </p>
                }
              >
                <Match when={mode() === "edit"}>
                  <EditForm
                    body={current().comment.body}
                    onCancel={() => setMode("view")}
                    onSave={(body) => {
                      props.onEdit(current().comment.id, body);
                      setMode("view");
                    }}
                  />
                </Match>
                <Match when={mode() === "delete"}>
                  <DeleteConfirm
                    onCancel={() => setMode("view")}
                    onConfirm={() => props.onDelete(current().comment.id)}
                  />
                </Match>
              </Switch>
            </>
          )}
        </Show>
      </PopoverContent>
    </Popover>
  );
}

export default CommentThread;
