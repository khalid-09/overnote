import EllipsisIcon from "./icons/ellipsis-icon";
import PencilIcon from "./icons/pencil-icon";
import TrashIcon from "./icons/trash-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { buttonVariants } from "./ui/button";

type CommentMenuProps = {
  onEdit: () => void;
  onDelete: () => void;
};

function CommentMenu(props: CommentMenuProps) {
  return (
    <DropdownMenu
      onAction={(value) => {
        if (value === "edit") props.onEdit();
        if (value === "delete") props.onDelete();
      }}
    >
      <DropdownMenuTrigger
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label="More options"
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label="Comment options">
        <DropdownMenuItem value="edit">
          <PencilIcon />
          Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem value="delete" variant="destructive">
          <TrashIcon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CommentMenu;
