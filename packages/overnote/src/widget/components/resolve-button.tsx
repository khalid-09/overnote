import { Show } from "solid-js";
import CircleCheckIcon from "./icons/circle-check-icon";
import ReopenIcon from "./icons/reopen-icon";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";

type ResolveButtonProps = {
  resolved: boolean;
  onResolve: (resolved: boolean) => Promise<void>;
};

// One button for both, so focus stays on it as the comment changes.
function ResolveButton(props: ResolveButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={props.resolved ? "Reopen thread" : "Resolve thread"}
      pendingAnnouncement="Saving"
      onClick={() => props.onResolve(!props.resolved)}
    >
      <Show
        when={props.resolved}
        fallback={<CircleCheckIcon class="in-data-pending:hidden" />}
      >
        <ReopenIcon class="in-data-pending:hidden" />
      </Show>
      <SpinnerIcon class="hidden in-data-pending:block" />
    </Button>
  );
}

export default ResolveButton;
