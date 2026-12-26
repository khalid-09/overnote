import { Show } from "solid-js";
import type { User } from "../../domain/person";
import { roleName } from "../lib/author";
import { cn } from "../lib/utils";
import MemberMenu from "./member-menu";
import PersonRow from "./person-row";

type MemberRowProps = {
  user: User;
  isYou: boolean;
  onRemove: () => void;
};

function MemberRow(props: MemberRowProps) {
  return (
    <PersonRow
      id={props.user.id}
      name={props.user.name}
      isYou={props.isYou}
      detail={props.user.email}
    >
      <span
        class={cn("text-xs text-muted-foreground", props.isYou && "pe-1.5")}
      >
        {roleName(props.user.role)}
      </span>
      <Show when={!props.isYou}>
        <MemberMenu name={props.user.name} onRemove={props.onRemove} />
      </Show>
    </PersonRow>
  );
}

export default MemberRow;
