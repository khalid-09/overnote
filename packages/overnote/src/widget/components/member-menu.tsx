import BanIcon from "./icons/ban-icon";
import EllipsisIcon from "./icons/ellipsis-icon";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type MemberMenuProps = {
  name: string;
  onRemove: () => void;
};

function MemberMenu(props: MemberMenuProps) {
  return (
    <DropdownMenu
      onAction={(value) => {
        if (value === "remove") props.onRemove();
      }}
    >
      <DropdownMenuTrigger
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`More options for ${props.name}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={`Options for ${props.name}`}>
        <DropdownMenuItem value="remove" variant="destructive">
          <BanIcon />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default MemberMenu;
