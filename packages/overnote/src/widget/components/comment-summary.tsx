import { authorName } from "../lib/comment";
import { cn, timeAgo } from "../lib/utils";
import type { Comment } from "../types";
import FormerSpot from "./former-spot";
import PersonAvatar from "./person-avatar";

type CommentSummaryProps = {
  comment: Comment;
};

/** What a row in a list of comments shows. */
function CommentSummary(props: CommentSummaryProps) {
  const time = (): string => {
    const { createdAt, resolvedAt } = props.comment;
    return resolvedAt
      ? `Resolved ${timeAgo(resolvedAt.epochMilliseconds).toLowerCase()}`
      : timeAgo(createdAt.epochMilliseconds);
  };

  return (
    <>
      <PersonAvatar
        id={props.comment.author?.id}
        name={authorName(props.comment)}
      />
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="flex items-baseline gap-2">
          <span class="truncate text-[13px]/5 font-semibold text-white">
            {authorName(props.comment)}
          </span>
          <span class="shrink-0 text-xs/5 text-muted-foreground">{time()}</span>
        </span>
        <span
          class={cn(
            "line-clamp-2 text-[13px]/5 wrap-break-word",
            props.comment.resolvedAt && "text-muted-foreground",
          )}
        >
          {props.comment.body}
        </span>
        <FormerSpot comment={props.comment} class="mbs-0.5" />
      </span>
    </>
  );
}

export default CommentSummary;
