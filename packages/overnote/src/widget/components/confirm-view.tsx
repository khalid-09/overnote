import { createAttempt } from "../lib/create-attempt";
import FailureMessage from "./failure-message";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { DialogDescription, DialogTitle } from "./ui/dialog";

type ConfirmViewProps = {
  title: string;
  description: string;
  action: string;
  /** The way out, where "Cancel" could be read as the action. */
  cancel?: string;
  isDestructive?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

function ConfirmView(props: ConfirmViewProps) {
  const { failed, attempt } = createAttempt();

  return (
    <div class="px-4 py-3.5 wrap-anywhere">
      <DialogTitle>{props.title}</DialogTitle>
      <DialogDescription class="mbs-0.5">{props.description}</DialogDescription>
      <FailureMessage visible={failed()} class="mbs-2">
        That didn't work. Try again.
      </FailureMessage>
      <div class="mbs-3 flex justify-end gap-2">
        <Button variant="outline" onClick={() => props.onCancel()}>
          {props.cancel ?? "Cancel"}
        </Button>
        <Button
          variant={props.isDestructive ? "destructive" : "default"}
          class="relative"
          pendingAnnouncement="Saving"
          onClick={() => attempt(() => props.onConfirm())}
        >
          <span class="in-data-pending:invisible">{props.action}</span>
          <SpinnerIcon class="absolute hidden in-data-pending:block" />
        </Button>
      </div>
    </div>
  );
}

export default ConfirmView;
