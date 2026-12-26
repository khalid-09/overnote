import type { Comment } from "../types";
import CommentSummary from "./comment-summary";
import { DropdownMenuItem } from "./ui/dropdown-menu";

type CommentListItemProps = {
  comment: Comment;
  current: boolean;
};

function CommentListItem(props: CommentListItemProps) {
  return (
    <DropdownMenuItem
      value={String(props.comment.id)}
      data-current={props.current ? "" : undefined}
      class="h-auto items-start gap-2 rounded-none px-4 py-2.5 font-normal data-current:bg-accent"
    >
      <CommentSummary comment={props.comment} />
    </DropdownMenuItem>
  );
}

export default CommentListItem;
