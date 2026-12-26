import { Show } from "solid-js";
import type { PeopleView } from "../types";
import BanIcon from "./icons/ban-icon";
import EllipsisIcon from "./icons/ellipsis-icon";
import PencilIcon from "./icons/pencil-icon";
import RefreshIcon from "./icons/refresh-icon";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type ReviewerMenuProps = {
  name: string;
  isOff: boolean;
  onPick: (view: PeopleView) => void;
};

function ReviewerMenu(props: ReviewerMenuProps) {
  return (
    <DropdownMenu
      onAction={(value) => {
        if (value === "rename") props.onPick("rename");
        if (value === "new-link") props.onPick("new-link");
        if (value === "turn-off") props.onPick("turn-off");
      }}
    >
      <DropdownMenuTrigger
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`More options for ${props.name}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={`Options for ${props.name}`}>
        <DropdownMenuItem value="rename">
          <PencilIcon />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem value="new-link">
          <RefreshIcon />
          New Link
        </DropdownMenuItem>
        <Show when={!props.isOff}>
          <DropdownMenuSeparator />
          <DropdownMenuItem value="turn-off" variant="destructive">
            <BanIcon />
            Turn Off Link
          </DropdownMenuItem>
        </Show>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ReviewerMenu;
