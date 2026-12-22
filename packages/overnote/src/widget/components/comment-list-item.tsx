import { timeAgo } from "../lib/utils";
import type { Comment } from "../types";
import FormerSpot from "./former-spot";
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
      class="h-auto flex-col items-stretch gap-0.5 rounded-none px-4 py-2.5 font-normal data-current:bg-accent"
    >
      <span class="text-xs/5 text-muted-foreground">
        {timeAgo(props.comment.createdAt.epochMilliseconds)}
      </span>
      <span class="line-clamp-2 text-[13px]/5 wrap-break-word">
        {props.comment.body}
      </span>
      <FormerSpot comment={props.comment} class="mbs-0.5" />
    </DropdownMenuItem>
  );
}

export default CommentListItem;
