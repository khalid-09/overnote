import { createSignal, For } from "solid-js";
import type { CommentId } from "../../domain/comment";
import { pinPosition, type Point } from "../lib/comment";
import { PIN_BUTTON_CLASS } from "../lib/constants";
import { cn } from "../lib/utils";
import type { Comment } from "../types";
import GroupListItem from "./group-list-item";
import PinIcon from "./pin-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type GroupPinProps = {
  /** Newest first, as the list shows them. */
  comments: Comment[];
  at: Point;
  listOpen: boolean;
  /** One of this group's comments is open in the card. */
  reading: boolean;
  current: CommentId | undefined;
  onListOpenChange: (open: boolean) => void;
  onSelect: (id: CommentId) => void;
};

const countSize = (count: number): string => {
  if (count > 99) return "text-[10px]";
  return count > 9 ? "text-[11px]" : "text-xs";
};

function GroupPin(props: GroupPinProps) {
  const [list, setList] = createSignal<HTMLElement>();

  return (
    <DropdownMenu
      open={props.listOpen}
      onOpenChange={(open) => props.onListOpenChange(open)}
      // The menu starts on its first row, which may not be the one last read.
      onOpenChangeComplete={(open) => {
        if (open) list()?.querySelector<HTMLElement>("[data-current]")?.focus();
      }}
      onAction={(value) => {
        const picked = props.comments.find(({ id }) => String(id) === value);
        if (picked) props.onSelect(picked.id);
      }}
    >
      <DropdownMenuTrigger
        aria-label={`${props.comments.length} comments`}
        class={PIN_BUTTON_CLASS}
        style={pinPosition(props.at)}
      >
        <PinIcon sent open={props.listOpen || props.reading} />
        <span
          aria-hidden="true"
          class={cn(
            "pointer-events-none absolute inset-0 text-center font-sans font-semibold text-white",
            countSize(props.comments.length),
            // After the size, which would otherwise set the line height.
            "leading-7",
          )}
        >
          {props.comments.length > 99 ? "99+" : props.comments.length}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        ref={setList}
        aria-label="Comments here"
        side="right"
        align="start"
        sideOffset={8}
        class="w-85 overflow-hidden rounded-2xl p-0 shadow-lg"
      >
        <p
          aria-hidden="true"
          class="border-be border-separator px-4 py-3 text-[13px]/5 font-semibold text-white"
        >
          {props.comments.length} comments
        </p>
        <div class="max-h-79 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto py-1">
          <For each={props.comments}>
            {(comment) => (
              <GroupListItem
                comment={comment}
                current={comment.id === props.current}
              />
            )}
          </For>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default GroupPin;
