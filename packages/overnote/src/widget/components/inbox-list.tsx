import { For, Show } from "solid-js";
import type { CommentId } from "../../domain/comment";
import type { Comment } from "../types";
import CommentSummary from "./comment-summary";

type InboxListProps = {
  comments: readonly Comment[];
  /** The comment last read, marked when coming back to the list. */
  current: CommentId | undefined;
  emptyTitle: string;
  emptyDescription: string;
  onSelect: (id: CommentId) => void;
};

function InboxList(props: InboxListProps) {
  return (
    <Show
      when={props.comments.length > 0}
      fallback={
        <div class="px-6 pbs-7 pbe-8 text-center">
          <p class="text-[13px]/5 font-semibold text-white">
            {props.emptyTitle}
          </p>
          <p class="mbs-0.5 text-xs/4.5 text-muted-foreground">
            {props.emptyDescription}
          </p>
        </div>
      }
    >
      <ul class="py-1">
        <For each={props.comments} keyed={(comment) => comment.id}>
          {(comment) => (
            <li>
              <button
                type="button"
                data-current={comment().id === props.current ? "" : undefined}
                class="flex w-full cursor-pointer items-start gap-2 px-4 py-2.5 text-start text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-current:bg-accent"
                onClick={() => props.onSelect(comment().id)}
              >
                <CommentSummary comment={comment()} />
              </button>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}

export default InboxList;
