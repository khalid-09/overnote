import {
  createEffect,
  createMemo,
  createSignal,
  Match,
  Show,
  Switch,
} from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { authorName, canDelete, canEdit, pinBox } from "../lib/comment";
import { createPinSide } from "../lib/create-pin-side";
import type { Anchor, Comment, ThreadGroup } from "../types";
import { timeAgo } from "../lib/utils";
import CommentMenu from "./comment-menu";
import GroupNav from "./group-nav";
import DeleteConfirm from "./delete-confirm";
import EditForm from "./edit-form";
import FormerSpot from "./former-spot";
import PersonAvatar from "./person-avatar";
import { Popover, PopoverContent } from "./ui/popover";

type CommentThreadProps = {
  you: Author;
  comment: Comment | undefined;
  /** The pin the card sits beside: the comment's own, or its group's. */
  anchor?: Anchor | undefined;
  /** What the card sits above when the comment has no pin. */
  toolbar?: Element | undefined;
  /** Set when the comment was opened from a list. */
  group: ThreadGroup | undefined;
  onClose: () => void;
  onEdit: (id: CommentId, body: string) => Promise<void>;
  onDelete: (id: CommentId) => Promise<void>;
};

type Shown = { comment: Comment; age: string };

type Mode = "view" | "edit" | "delete";

function CommentThread(props: CommentThreadProps) {
  // Holds on to the last comment so the card keeps its text while animating out.
  const shown = createMemo<Shown | undefined>((last) => {
    const { comment } = props;
    return comment
      ? { comment, age: timeAgo(comment.createdAt.epochMilliseconds) }
      : last;
  });

  const [mode, setMode] = createSignal<Mode>("view");

  // A memo, or a reload of the same comment would count as a change.
  const openId = createMemo(() => props.comment?.id);

  // Every comment opens on its text, whatever the last one was left doing.
  createEffect(openId, () => {
    setMode("view");
  });

  const time = ({ comment, age }: Shown): string => {
    if (mode() === "edit") return "Editing";
    return comment.editedAt === null ? age : `${age} · Edited`;
  };

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.anchor);
  const pinSide = createPinSide();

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
        else if (reason === "escape-key" && props.group) props.group.onBack();
        else props.onClose();
      }}
    >
      <PopoverContent
        anchor={props.toolbar ?? pin}
        side={props.toolbar ? "top" : pinSide()}
        align={props.toolbar ? "center" : "start"}
        // The card itself, so opening it doesn't single out the menu button.
        initialFocus="content"
        // Our own label would win over the delete question's title.
        aria-label={mode() === "delete" ? undefined : "Comment"}
        class="flex max-h-(--available-height) w-85 max-w-[calc(100%-16px)] scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent flex-col overflow-y-auto px-4 py-3.5"
        onKeyDown={(event) => {
          // Only on the card itself: a field or menu keeps its own arrows.
          if (!props.group || event.target !== event.currentTarget) return;
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          props.group.onStep(event.key === "ArrowUp" ? -1 : 1);
        }}
      >
        <Show when={props.group}>
          {(group) => (
            <GroupNav
              position={group().position}
              total={group().total}
              onBack={group().onBack}
              onStep={group().onStep}
            />
          )}
        </Show>
        <Show when={shown()}>
          {(current) => (
            <>
              <div class="flex h-7 items-center gap-2">
                <PersonAvatar
                  id={current().comment.author?.id}
                  name={authorName(current().comment)}
                />
                <p class="truncate text-[13px]/5 font-semibold text-white">
                  {authorName(current().comment)}
                </p>
                <p class="shrink-0 text-xs/5 text-muted-foreground">
                  {time(current())}
                </p>
                <Show
                  when={
                    mode() === "view" && canDelete(props.you, current().comment)
                  }
                >
                  <div class="ms-auto -me-1.5">
                    <CommentMenu
                      canEdit={canEdit(props.you, current().comment)}
                      onEdit={() => setMode("edit")}
                      onDelete={() => setMode("delete")}
                    />
                  </div>
                </Show>
              </div>
              <Switch
                fallback={
                  <>
                    <p class="mbs-2 max-h-60 min-h-5 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto text-[13px]/5 wrap-break-word whitespace-pre-wrap text-foreground">
                      {current().comment.body}
                    </p>
                    <FormerSpot comment={current().comment} class="mbs-1.5" />
                  </>
                }
              >
                <Match when={mode() === "edit"}>
                  <EditForm
                    body={current().comment.body}
                    onCancel={() => setMode("view")}
                    onSave={async (body) => {
                      await props.onEdit(current().comment.id, body);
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
