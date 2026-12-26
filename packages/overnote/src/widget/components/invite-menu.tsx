import BanIcon from "./icons/ban-icon";
import EllipsisIcon from "./icons/ellipsis-icon";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

type InviteMenuProps = {
  name: string;
  onCancelInvite: () => void;
};

function InviteMenu(props: InviteMenuProps) {
  return (
    <DropdownMenu
      onAction={(value) => {
        if (value === "cancel-invite") props.onCancelInvite();
      }}
    >
      <DropdownMenuTrigger
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`More options for ${props.name}`}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label={`Options for ${props.name}`}>
        <DropdownMenuItem value="cancel-invite" variant="destructive">
          <BanIcon />
          Cancel Invite
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default InviteMenu;
