import { For, Show } from "solid-js";
import type { Invite, InviteId } from "../../domain/invite";
import type { User } from "../../domain/person";
import type { Reviewer, ReviewerId } from "../../domain/reviewer";
import { roleName } from "../lib/author";
import type { PeopleView } from "../types";
import InviteRow from "./invite-row";
import PersonRow from "./person-row";
import ReviewerRow from "./reviewer-row";

type PeopleListProps = {
  /** The admin who is looking. */
  youId: string;
  team: readonly User[];
  /** Teammates who haven't joined yet. */
  invites: readonly Invite[];
  reviewers: readonly Reviewer[];
  onPick: (id: ReviewerId | InviteId, view: PeopleView) => void;
};

function PeopleList(props: PeopleListProps) {
  return (
    <div class="scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto">
      <section class="py-2">
        <h3 class="px-4 pbs-0.5 pbe-1 text-xs/4 font-medium text-muted-foreground">
          Team
        </h3>
        <ul>
          <For each={props.team}>
            {(user) => (
              <PersonRow
                id={user.id}
                name={user.name}
                isYou={user.id === props.youId}
                detail={user.email}
              >
                <span class="pe-1.5 text-xs text-muted-foreground">
                  {roleName(user.role)}
                </span>
              </PersonRow>
            )}
          </For>
          <For each={props.invites}>
            {(invite) => (
              <InviteRow
                invite={invite}
                onCancelInvite={() => props.onPick(invite.id, "cancel-invite")}
              />
            )}
          </For>
        </ul>
      </section>
      <section class="border-bs border-separator py-2">
        <h3 class="px-4 pbs-0.5 pbe-1 text-xs/4 font-medium text-muted-foreground">
          Reviewers
        </h3>
        <Show
          when={props.reviewers.length > 0}
          fallback={
            <p class="px-4 py-1.5 text-xs/4.5 text-pretty text-muted-foreground">
              Nobody yet. Invite a client to comment from their own link.
            </p>
          }
        >
          <ul>
            <For each={props.reviewers}>
              {(reviewer) => (
                <ReviewerRow
                  reviewer={reviewer}
                  onPick={(view) => props.onPick(reviewer.id, view)}
                />
              )}
            </For>
          </ul>
        </Show>
      </section>
    </div>
  );
}

export default PeopleList;
