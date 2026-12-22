import { Show } from "solid-js";
import { cn } from "../lib/utils";
import type { Comment } from "../types";
import UnpinnedIcon from "./icons/unpinned-icon";

type FormerSpotProps = {
  comment: Comment;
  class?: string;
};

/** The text an unpinned comment was left on, when there was any. */
function FormerSpot(props: FormerSpotProps) {
  return (
    <Show when={!props.comment.anchor && props.comment.anchorText}>
      {(text) => (
        <span
          class={cn(
            "flex items-center gap-1.5 text-xs/4.5 text-muted-foreground",
            props.class,
          )}
        >
          <UnpinnedIcon class="size-3" />
          <span class="truncate">Was on “{text()}”</span>
        </span>
      )}
    </Show>
  );
}

export default FormerSpot;
