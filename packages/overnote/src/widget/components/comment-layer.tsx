import { createMemo, createSignal, For, Show } from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { isPinned } from "../lib/comment";
import { createPinGroups } from "../lib/create-pin-groups";
import { threadGroup } from "../lib/thread-group";
import type { Comment, ReplyActions } from "../types";
import CommentPin from "./comment-pin";
import CommentThread from "./comment-thread";
import GroupPin from "./group-pin";

type CommentLayerProps = {
  you: Author;
  comments: readonly Comment[];
  openId: CommentId | undefined;
  /** The group whose list is open, named by its oldest comment. */
  listId: CommentId | undefined;
  onOpen: (id: CommentId | undefined) => void;
  onList: (id: CommentId | undefined) => void;
  onEdit: (id: CommentId, body: string) => Promise<void>;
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
  const pinned = () => props.comments.filter(isPinned);
  const groups = createPinGroups(pinned);
  const groupIds = createMemo(() =>
    groups().map(([first]) => first.comment.id),
  );
  const [lastRead, setLastRead] = createSignal<CommentId>();

  const openComment = () => pinned().find(({ id }) => id === props.openId);

  const openGroup = createMemo(() =>
    groups().find(
      (group) =>
        group.length > 1 &&
        group.some(({ comment }) => comment.id === props.openId),
    ),
  );

  const thread = createMemo(() => {
    const group = openGroup();
    const openId = props.openId;
    if (!group) return undefined;
    const backToList = () => {
      setLastRead(openId);
      props.onList(group[0].comment.id);
    };
    return threadGroup(newestFirst(group), openId, backToList, props.onOpen);
  });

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
                    onSelect={(picked) => props.onOpen(picked)}
                  />
                </Show>
              )}
            </Show>
          );
        }}
      </For>
      <CommentThread
        you={props.you}
        comment={openComment()}
        anchor={openGroup()?.[0].comment.anchor ?? openComment()?.anchor}
        group={thread()}
        onClose={() => props.onOpen(undefined)}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        replies={props.replies}
      />
    </>
  );
}

export default CommentLayer;
