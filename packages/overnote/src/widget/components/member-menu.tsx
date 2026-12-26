import type { PeopleView } from "../types";
import BanIcon from "./icons/ban-icon";
import EllipsisIcon from "./icons/ellipsis-icon";
import LinkIcon from "./icons/link-icon";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type MemberMenuProps = {
  name: string;
  onPick: (view: PeopleView) => void;
};

function MemberMenu(props: MemberMenuProps) {
  return (
    <DropdownMenu
      onAction={(value) => {
        if (value === "reset") props.onPick("reset");
        if (value === "remove") props.onPick("remove");
      }}
    >
      <DropdownMenuTrigger
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`More options for ${props.name}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={`Options for ${props.name}`}>
        <DropdownMenuItem value="reset">
          <LinkIcon />
          Reset Link
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem value="remove" variant="destructive">
          <BanIcon />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default MemberMenu;
