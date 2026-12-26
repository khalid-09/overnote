import {
  createEffect,
  createMemo,
  createSignal,
  flush,
  For,
  Match,
  Show,
  Switch,
} from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId, ReplyId } from "../../domain/comment";
import {
  authorName,
  canDelete,
  canEdit,
  canResolve,
  pinBox,
} from "../lib/comment";
import { createPinSide } from "../lib/create-pin-side";
import type { Anchor, Comment, ReplyActions, ThreadGroup } from "../types";
import { cn, timeAgo } from "../lib/utils";
import CommentMenu from "./comment-menu";
import CommentReply from "./comment-reply";
import GroupNav from "./group-nav";
import DeleteConfirm from "./delete-confirm";
import EditForm from "./edit-form";
import FailureMessage from "./failure-message";
import FormerSpot from "./former-spot";
import MessageForm from "./message-form";
import PersonAvatar from "./person-avatar";
import ResolveButton from "./resolve-button";
import ResolvedLabel from "./resolved-label";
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
  onResolve: (id: CommentId, resolved: boolean) => Promise<void>;
  onDelete: (id: CommentId) => Promise<void>;
  replies: ReplyActions;
};

type Shown = { comment: Comment; age: string };

/** What is being edited or deleted: the comment, or one of its replies. */
type Task = { kind: "edit" | "delete"; id: CommentId | ReplyId };

function CommentThread(props: CommentThreadProps) {
  // Holds on to the last comment so the card keeps its text while animating out.
  const shown = createMemo<Shown | undefined>((last) => {
    const { comment } = props;
    return comment
      ? { comment, age: timeAgo(comment.createdAt.epochMilliseconds) }
      : last;
  });

  const [task, setTask] = createSignal<Task>();
  /** The comment that couldn't be resolved or reopened. */
  const [failedId, setFailedId] = createSignal<CommentId>();
  const [card, setCard] = createSignal<HTMLElement>();
  const [scroller, setScroller] = createSignal<HTMLElement>();

  const isDoing = (kind: Task["kind"], id: Task["id"] | undefined) =>
    task()?.kind === kind && task()?.id === id;
  const finish = () => setTask(undefined);

  const sendReply = async (to: CommentId, body: string) => {
    await props.replies.add(to, body);
    flush();
    scroller()?.scrollTo({ top: scroller()?.scrollHeight ?? 0 });
  };

  const resolve = (id: CommentId, resolved: boolean) => {
    setFailedId(undefined);
    return props.onResolve(id, resolved).catch((error: unknown) => {
      setFailedId(id);
      // Rethrown, so the button still records it and it shows in the console.
      throw error;
    });
  };

  const isResolved = () => shown()?.comment.resolvedAt != null;

  // A memo, or a reload of the same comment would count as a change.
  const openId = createMemo(() => props.comment?.id);

  // Every comment opens on its text, whatever the last one was left doing.
  createEffect(openId, () => {
    setTask(undefined);
    setFailedId(undefined);
  });

  const time = ({ comment, age }: Shown): string => {
    if (isDoing("edit", comment.id)) return "Editing";
    return comment.editedAt === null ? age : `${age} · Edited`;
  };

  // Deleting the comment deletes them too, so they'd only be in the way.
  const replies = () => {
    const comment = shown()?.comment;
    return comment && !isDoing("delete", comment.id) ? comment.replies : [];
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
        if (reason === "escape-key" && task()?.kind === "edit") finish();
        else if (reason === "escape-key" && props.group) props.group.onBack();
        else props.onClose();
      }}
    >
      <PopoverContent
        ref={setCard}
        anchor={props.toolbar ?? pin}
        side={props.toolbar ? "top" : pinSide()}
        align={props.toolbar ? "center" : "start"}
        // The card itself, so opening it doesn't single out the menu button.
        initialFocus="content"
        // Our own label would win over the delete question's title.
        aria-label={task()?.kind === "delete" ? undefined : "Comment"}
        class="flex max-h-[min(var(--available-height),520px)] w-85 max-w-[calc(100%-16px)] flex-col"
        onKeyDown={(event) => {
          // Only on the card itself: a field or menu keeps its own arrows.
          if (!props.group || event.target !== event.currentTarget) return;
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault();
          props.group.onStep(event.key === "ArrowUp" ? -1 : 1);
        }}
      >
        <div
          ref={setScroller}
          data-resolved={isResolved() ? "" : undefined}
          class="min-h-0 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto"
        >
          <div class="px-4 py-3.5">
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
                    <Show
                      when={
                        isResolved() && !isDoing("edit", current().comment.id)
                      }
                      fallback={
                        <p class="shrink-0 text-xs/5 text-muted-foreground">
                          {time(current())}
                        </p>
                      }
                    >
                      <ResolvedLabel />
                    </Show>
                    <Show when={!task()}>
                      <div class="ms-auto -me-1.5 flex gap-2">
                        {/* Keyed, so one comment's spinner isn't on the next. */}
                        <Show
                          when={
                            canResolve(props.you, current().comment) &&
                            current().comment.id
                          }
                          keyed
                        >
                          {(id) => (
                            <ResolveButton
                              resolved={isResolved()}
                              onResolve={(resolved) => resolve(id, resolved)}
                            />
                          )}
                        </Show>
                        <Show
                          when={
                            !isResolved() &&
                            canDelete(props.you, current().comment)
                          }
                        >
                          <CommentMenu
                            label="Comment options"
                            canEdit={canEdit(props.you, current().comment)}
                            onEdit={() =>
                              setTask({
                                kind: "edit",
                                id: current().comment.id,
                              })
                            }
                            onDelete={() =>
                              setTask({
                                kind: "delete",
                                id: current().comment.id,
                              })
                            }
                          />
                        </Show>
                      </div>
                    </Show>
                  </div>
                  <FailureMessage
                    visible={failedId() === current().comment.id}
                    class="mbs-2"
                  >
                    Couldn't save. Try again.
                  </FailureMessage>
                  <Switch
                    fallback={
                      <>
                        <p class="mbs-2 max-h-60 min-h-5 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto text-[13px]/5 wrap-break-word whitespace-pre-wrap text-foreground in-data-resolved:text-muted-foreground">
                          {current().comment.body}
                        </p>
                        <FormerSpot
                          comment={current().comment}
                          class="mbs-1.5"
                        />
                      </>
                    }
                  >
                    <Match when={isDoing("edit", current().comment.id)}>
                      <EditForm
                        label="Edit comment"
                        body={current().comment.body}
                        onCancel={finish}
                        onSave={async (body) => {
                          await props.onEdit(current().comment.id, body);
                          finish();
                        }}
                      />
                    </Match>
                    <Match when={isDoing("delete", current().comment.id)}>
                      <DeleteConfirm
                        title="Delete this comment?"
                        description={
                          current().comment.replies.length > 0
                            ? "Its replies are deleted too. This can't be undone."
                            : "This can't be undone."
                        }
                        onCancel={finish}
                        onConfirm={() => props.onDelete(current().comment.id)}
                      />
                    </Match>
                  </Switch>
                </>
              )}
            </Show>
          </div>
          <Show when={replies().length > 0}>
            <ul
              aria-label="Replies"
              class="flex flex-col gap-3.5 border-bs border-separator px-4 py-3.5"
            >
              <For each={replies()} keyed={(reply) => reply.id}>
                {(reply) => (
                  <CommentReply
                    you={props.you}
                    reply={reply()}
                    menu={!task() && !isResolved()}
                    editing={isDoing("edit", reply().id)}
                    deleting={isDoing("delete", reply().id)}
                    onEdit={() => setTask({ kind: "edit", id: reply().id })}
                    onDelete={() => setTask({ kind: "delete", id: reply().id })}
                    onCancel={finish}
                    onSave={async (body) => {
                      const to = shown()?.comment.id;
                      if (to) await props.replies.edit(to, reply().id, body);
                      finish();
                    }}
                    onRemove={async () => {
                      const to = shown()?.comment.id;
                      if (to) await props.replies.remove(to, reply().id);
                      finish();
                      card()?.focus();
                    }}
                  />
                )}
              </For>
            </ul>
          </Show>
        </div>
        {/* Keyed, so what was typed for one comment isn't sent to the next. */}
        <Show when={shown()?.comment.id} keyed>
          {(id) => (
            <div
              class={cn(
                "border-bs border-separator p-2",
                (task() || isResolved()) && "hidden",
              )}
            >
              <MessageForm
                label="Reply"
                placeholder="Reply"
                sendLabel="Send reply"
                clearOnSend
                onSubmit={(body) => sendReply(id, body)}
              />
            </div>
          )}
        </Show>
      </PopoverContent>
    </Popover>
  );
}

export default CommentThread;
