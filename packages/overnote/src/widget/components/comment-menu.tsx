import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/solid/menu";

type CommentMenuProps = {
  onEdit: () => void;
  onDelete: () => void;
};

function CommentMenu(props: CommentMenuProps) {
  return (
    <Menu
      onAction={(value) => {
        if (value === "edit") props.onEdit();
        if (value === "delete") props.onDelete();
      }}
    >
      <MenuTrigger
        aria-label="More options"
        class="flex size-7 cursor-pointer items-center justify-center rounded-full text-white/72 transition-[background-color,color] duration-150 ease-out hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-focus aria-expanded:bg-white/10 aria-expanded:text-white"
      >
        <svg
          aria-hidden="true"
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="5" cy="12" r="1" />
          <circle cx="12" cy="12" r="1" />
          <circle cx="19" cy="12" r="1" />
        </svg>
      </MenuTrigger>
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={6}
        aria-label="Comment options"
        class="w-44 cursor-default rounded-xl border border-white/10 bg-[#171717] p-1 font-sans shadow-[0_8px_24px_rgb(0_0_0/0.28)]"
      >
        <MenuItem
          value="edit"
          class="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] font-medium text-white/86 outline-hidden data-highlighted:bg-white/8 data-highlighted:text-white"
        >
          <svg
            aria-hidden="true"
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            <path d="m15 5 4 4" />
          </svg>
          Edit
        </MenuItem>
        <MenuSeparator class="my-1 h-px bg-white/8" />
        <MenuItem
          value="delete"
          class="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] font-medium text-danger-soft outline-hidden data-highlighted:bg-white/8"
        >
          <svg
            aria-hidden="true"
            class="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export default CommentMenu;
