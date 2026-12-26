import type { Invite } from "../../domain/invite";
import { roleName } from "../lib/author";
import { daysLeft } from "../lib/utils";
import InviteMenu from "./invite-menu";
import PersonRow from "./person-row";

type InviteRowProps = {
  invite: Invite;
  onCancelInvite: () => void;
};

function InviteRow(props: InviteRowProps) {
  const detail = () => {
    const days = daysLeft(props.invite.expiresAt.epochMilliseconds);
    if (days === 0) return "Invite expired";
    return `Invite sent, ${days} ${days === 1 ? "day" : "days"} left`;
  };

  return (
    <PersonRow name={props.invite.name} detail={detail()}>
      <span class="text-xs text-muted-foreground">
        {roleName(props.invite.role)}
      </span>
      <InviteMenu
        name={props.invite.name}
        onCancelInvite={props.onCancelInvite}
      />
    </PersonRow>
  );
}

export default InviteRow;
