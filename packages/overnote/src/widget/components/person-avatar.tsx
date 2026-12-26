import { avatarColor, initials } from "../lib/author";
import { cn } from "../lib/utils";
import { Avatar, AvatarFallback } from "./ui/avatar";

type PersonAvatarProps = {
  /** Picks their colour. Without it the avatar is gray. */
  id?: string | undefined;
  name: string;
  size?: "default" | "sm";
};

/** A person's initials. Their name is always nearby, so it's hidden from screen readers. */
function PersonAvatar(props: PersonAvatarProps) {
  return (
    <Avatar aria-hidden="true" class={cn(props.size === "sm" && "size-5")}>
      <AvatarFallback
        class={cn(avatarColor(props.id), props.size === "sm" && "text-[9px]")}
      >
        {initials(props.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export default PersonAvatar;
