import { authorName } from "../lib/comment";
import { timeAgo } from "../lib/utils";
import type { Comment } from "../types";
import FormerSpot from "./former-spot";
import PersonAvatar from "./person-avatar";
import { DropdownMenuItem } from "./ui/dropdown-menu";

type CommentListItemProps = {
  comment: Comment;
  /** The comment last read, marked when coming back to the list. */
  current: boolean;
};

function CommentListItem(props: CommentListItemProps) {
  return (
    <DropdownMenuItem
      value={String(props.comment.id)}
      data-current={props.current ? "" : undefined}
      class="h-auto items-start gap-2 rounded-none px-4 py-2.5 font-normal data-current:bg-accent"
    >
      <PersonAvatar
        id={props.comment.author?.id}
        name={authorName(props.comment)}
      />
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="flex items-baseline gap-2">
          <span class="truncate text-[13px]/5 font-semibold text-white">
            {authorName(props.comment)}
          </span>
          <span class="shrink-0 text-xs/5 text-muted-foreground">
            {timeAgo(props.comment.createdAt.epochMilliseconds)}
          </span>
        </span>
        <span class="line-clamp-2 text-[13px]/5 wrap-break-word">
          {props.comment.body}
        </span>
        <FormerSpot comment={props.comment} class="mbs-0.5" />
      </span>
    </DropdownMenuItem>
  );
}

export default CommentListItem;
