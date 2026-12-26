import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { hasPin, isPinned } from "../lib/comment";
import { createPinGroups } from "../lib/create-pin-groups";
import { revealAnchor } from "../lib/reveal-anchor";
import { threadGroup } from "../lib/thread-group";
import type { Comment, ReplyActions, Trail } from "../types";
import CommentPin from "./comment-pin";
import CommentThread from "./comment-thread";
import GroupPin from "./group-pin";

type CommentLayerProps = {
  you: Author;
  comments: readonly Comment[];
  openId: CommentId | undefined;
  /** The group whose list is open, named by its oldest comment. */
  listId: CommentId | undefined;
  trail: Trail | undefined;
  onOpen: (id: CommentId | undefined, trail?: Trail) => void;
  onList: (id: CommentId | undefined) => void;
  onEdit: (id: CommentId, body: string) => Promise<void>;
  onResolve: (id: CommentId, resolved: boolean) => Promise<void>;
  onDelete: (id: CommentId) => Promise<void>;
  replies: ReplyActions;
};

const newestFirst = (pins: { comment: Comment }[]): Comment[] => {
  const comments = pins.map(({ comment }) => comment);
  comments.reverse();
  return comments;
};

// Everything that reads the comments, so it can all wait in one boundary.
function CommentLayer(props: CommentLayerProps) {
  const pinned = () =>
    props.comments.filter(isPinned).filter(({ resolvedAt }) => !resolvedAt);
  const groups = createPinGroups(pinned);
  const groupIds = createMemo(() =>
    groups().map(([first]) => first.comment.id),
  );
  const [lastRead, setLastRead] = createSignal<CommentId>();

  const openComment = createMemo(() =>
    props.comments.filter(hasPin).find(({ id }) => id === props.openId),
  );

  // The one resolved comment on the page: the others are only in the inbox.
  const openResolved = () => {
    const comment = openComment();
    return comment?.resolvedAt ? comment : undefined;
  };

  const shownId = createMemo(() => openComment()?.id);
  createEffect(shownId, () => {
    const comment = openComment();
    if (comment) revealAnchor(comment.anchor);
  });

  const openGroup = createMemo(() =>
    groups().find(
      (group) =>
        group.length > 1 &&
        group.some(({ comment }) => comment.id === props.openId),
    ),
  );

  const openFromGroup = (comments: Comment[], picked: CommentId) => {
    const ids = comments.map(({ id }) => id);
    props.onOpen(picked, {
      ids,
      onBack: (from) => {
        setLastRead(from);
        // Found again, since resolving can take away the one that names it.
        const group = groups().find((pins) =>
          pins.some(({ comment }) => ids.includes(comment.id)),
        );
        props.onOpen(undefined);
        if (group && group.length > 1) props.onList(group[0].comment.id);
      },
    });
  };

  return (
    <>
      <For each={groupIds()}>
        {(id) => {
          const pins = () =>
            groups().find(([first]) => first.comment.id === id) ?? [];
          const reading = () =>
            pins().some(({ comment }) => comment.id === props.openId);
          return (
            <Show when={pins()[0]}>
              {(oldest) => (
                <Show
                  when={pins().length > 1}
                  fallback={
                    <CommentPin
                      anchor={oldest().comment.anchor}
                      comment={oldest().comment}
                      open={props.openId === id}
                      onToggle={() =>
                        props.onOpen(props.openId === id ? undefined : id)
                      }
                    />
                  }
                >
                  <GroupPin
                    comments={newestFirst(pins())}
                    at={oldest().point}
                    listOpen={props.listId === id}
                    reading={reading()}
                    current={lastRead()}
                    onListOpenChange={(open) => {
                      // A press on the pin whose card is open closes the card.
                      if (open && reading()) return props.onOpen(undefined);
                      if (!open) setLastRead(undefined);
                      props.onList(open ? id : undefined);
                    }}
                    onSelect={(picked) =>
                      openFromGroup(newestFirst(pins()), picked)
                    }
                  />
                </Show>
              )}
            </Show>
          );
        }}
      </For>
      <Show when={openResolved()}>
        {(comment) => (
          <CommentPin
            anchor={comment().anchor}
            comment={comment()}
            open
            onToggle={() => props.onOpen(undefined)}
          />
        )}
      </Show>
      <CommentThread
        you={props.you}
        comment={openComment()}
        anchor={openGroup()?.[0].comment.anchor ?? openComment()?.anchor}
        group={threadGroup(
          props.comments,
          props.trail,
          props.openId,
          props.onOpen,
        )}
        onClose={() => props.onOpen(undefined)}
        onEdit={props.onEdit}
        onResolve={props.onResolve}
        onDelete={props.onDelete}
        replies={props.replies}
      />
    </>
  );
}

export default CommentLayer;
