import type { CommentId } from "../../domain/comment";
import { pinPosition, type Point } from "../lib/comment";
import { PIN_BUTTON_CLASS } from "../lib/constants";
import { cn } from "../lib/utils";
import type { Comment } from "../types";
import CommentList from "./comment-list";
import PinIcon from "./pin-icon";
import { DropdownMenuTrigger } from "./ui/dropdown-menu";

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
  return (
    <CommentList
      comments={props.comments}
      label="Comments here"
      title={`${props.comments.length} comments`}
      open={props.listOpen}
      current={props.current}
      onOpenChange={props.onListOpenChange}
      onSelect={props.onSelect}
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
    </CommentList>
  );
}

export default GroupPin;
