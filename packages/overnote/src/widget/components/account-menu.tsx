import { Show } from "solid-js";
import { isAdmin, type Author } from "../../domain/author";
import { initials, roleLabel } from "../lib/author";
import { cn } from "../lib/utils";
import LogOutIcon from "./icons/log-out-icon";
import PeopleIcon from "./icons/people-icon";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { buttonVariants } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ToolbarButton } from "./ui/toolbar";

type AccountMenuProps = {
  author: Author;
  onOpen: () => void;
  onPeople: () => void;
  onLogOut: () => Promise<void>;
};

function AccountMenu(props: AccountMenuProps) {
  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) props.onOpen();
      }}
      onAction={(value) => {
        if (value === "people") props.onPeople();
        if (value === "log-out") void props.onLogOut();
      }}
    >
      <DropdownMenuTrigger
        render={(trigger) => <ToolbarButton {...trigger} />}
        aria-label={`Account: ${props.author.name}`}
        class={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-9")}
      >
        <Avatar aria-hidden="true">
          <AvatarFallback>{initials(props.author.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        sideOffset={12}
        aria-label="Account"
        class="w-50"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel class="flex items-center gap-2">
            <Avatar aria-hidden="true">
              <AvatarFallback>{initials(props.author.name)}</AvatarFallback>
            </Avatar>
            <div class="min-w-0">
              <p class="truncate text-[13px]/4.5 font-semibold text-white">
                {props.author.name}
              </p>
              <p class="text-xs/4 text-muted-foreground">
                {roleLabel(props.author)}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <Show when={isAdmin(props.author)}>
            <DropdownMenuItem value="people">
              <PeopleIcon />
              People
            </DropdownMenuItem>
          </Show>
          <DropdownMenuItem value="log-out">
            <LogOutIcon />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default AccountMenu;
