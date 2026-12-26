import { Show } from "solid-js";
import type { Reviewer } from "../../domain/reviewer";
import { reviewLink } from "../lib/overnote-link";
import { timeAgo } from "../lib/utils";
import type { PeopleView } from "../types";
import CopyLinkButton from "./copy-link-button";
import PersonRow from "./person-row";
import ReviewerMenu from "./reviewer-menu";

type ReviewerRowProps = {
  reviewer: Reviewer;
  onPick: (view: PeopleView) => void;
};

function ReviewerRow(props: ReviewerRowProps) {
  const detail = () => {
    const { token, lastSeenAt } = props.reviewer;
    if (!token) return "Link turned off";
    if (!lastSeenAt) return "Hasn't opened the link";
    return `Here ${timeAgo(lastSeenAt.epochMilliseconds).toLowerCase()}`;
  };

  return (
    <PersonRow
      id={props.reviewer.id}
      name={props.reviewer.name}
      detail={detail()}
    >
      <div class="flex">
        <Show when={props.reviewer.token}>
          {(token) => (
            <CopyLinkButton
              name={props.reviewer.name}
              link={reviewLink(token())}
              onRefused={() => props.onPick("link")}
            />
          )}
        </Show>
        <ReviewerMenu
          name={props.reviewer.name}
          isOff={!props.reviewer.token}
          onPick={props.onPick}
        />
      </div>
    </PersonRow>
  );
}

export default ReviewerRow;
