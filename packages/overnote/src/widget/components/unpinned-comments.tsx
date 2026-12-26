import { createSignal, Show } from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { isPinned } from "../lib/comment";
import { threadGroup } from "../lib/thread-group";
import { cn } from "../lib/utils";
import type { Comment, ReplyActions } from "../types";
import CommentList from "./comment-list";
import CommentThread from "./comment-thread";
import UnpinnedIcon from "./icons/unpinned-icon";
import { buttonVariants } from "./ui/button";
import { DropdownMenuTrigger } from "./ui/dropdown-menu";
import { ToolbarButton, ToolbarSeparator } from "./ui/toolbar";

type UnpinnedCommentsProps = {
  you: Author;
  comments: readonly Comment[];
  /** What the list and the card open above. */
  toolbar: Element | undefined;
  openId: CommentId | undefined;
  /** The open list, named by its oldest comment. */
  listId: CommentId | undefined;
  onOpen: (id: CommentId | undefined) => void;
  onList: (id: CommentId | undefined) => void;
  onEdit: (id: CommentId, body: string) => Promise<void>;
  onDelete: (id: CommentId) => Promise<void>;
  replies: ReplyActions;
};

const newestFirst = (comments: readonly Comment[]): Comment[] => {
  const sorted = [...comments];
  sorted.sort(
    (a, b) => b.createdAt.epochMilliseconds - a.createdAt.epochMilliseconds,
  );
  return sorted;
};

/** The comments whose spot on the page is gone, behind a count. */
function UnpinnedComments(props: UnpinnedCommentsProps) {
  const [lastRead, setLastRead] = createSignal<CommentId>();

  const comments = () =>
    newestFirst(props.comments.filter((comment) => !isPinned(comment)));
  const count = () => comments().length;
  const listName = () => comments().at(-1)?.id;
  const listOpen = () => count() > 0 && props.listId === listName();
  const reading = () => comments().find(({ id }) => id === props.openId);

  const title = () =>
    count() === 1 ? "1 unpinned comment" : `${count()} unpinned comments`;

  const backToList = () => {
    setLastRead(props.openId);
    props.onList(listName());
  };

  return (
    <Show when={count() > 0}>
      <ToolbarSeparator />
      <CommentList
        comments={comments()}
        label="Unpinned comments"
        title={title()}
        description="Their spot on this page changed or is gone."
        toolbar={props.toolbar}
        open={listOpen()}
        current={lastRead()}
        onOpenChange={(open) => {
          // A press on the count while a card is open closes the card.
          if (open && reading()) return props.onOpen(undefined);
          if (!open) setLastRead(undefined);
          props.onList(open ? listName() : undefined);
        }}
        onSelect={(picked) => props.onOpen(picked)}
      >
        <DropdownMenuTrigger
          render={(trigger) => <ToolbarButton {...trigger} />}
          aria-label={title()}
          class={cn(
            buttonVariants({ variant: "ghost" }),
            "h-9 gap-1.5 text-[13px] tabular-nums",
            reading() && "bg-accent text-white",
          )}
        >
          <UnpinnedIcon />
          <span aria-hidden="true">{count() > 99 ? "99+" : count()}</span>
        </DropdownMenuTrigger>
      </CommentList>
      <CommentThread
        you={props.you}
        comment={reading()}
        toolbar={props.toolbar}
        group={threadGroup(comments(), props.openId, backToList, props.onOpen)}
        onClose={() => props.onOpen(undefined)}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        replies={props.replies}
      />
    </Show>
  );
}

export default UnpinnedComments;
