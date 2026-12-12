import { createAttempt } from "../lib/create-attempt";
import { focusCard } from "../lib/utils";
import FailureMessage from "./failure-message";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { PopoverDescription, PopoverFooter, PopoverTitle } from "./ui/popover";

type DeleteConfirmProps = {
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

function DeleteConfirm(props: DeleteConfirmProps) {
  const { failed, attempt } = createAttempt();

  return (
    <div class="mbs-2.5">
      <PopoverTitle>Delete this comment?</PopoverTitle>
      <PopoverDescription>This can't be undone.</PopoverDescription>
      <FailureMessage visible={failed()} class="mbs-2">
        Couldn't delete. Try again.
      </FailureMessage>
      <PopoverFooter>
        <Button
          // A frame late, after the closing menu has put focus back itself.
          ref={(button: HTMLElement) =>
            requestAnimationFrame(() => button.focus())
          }
          variant="outline"
          onClick={({ currentTarget }) => {
            focusCard(currentTarget);
            props.onCancel();
          }}
        >
          Cancel
        </Button>
        <Button
          variant="destructive"
          class="relative"
          pendingAnnouncement="Deleting"
          onClick={() => attempt(() => props.onConfirm())}
        >
          <span class="in-data-pending:invisible">Delete</span>
          <SpinnerIcon class="absolute hidden in-data-pending:block" />
        </Button>
      </PopoverFooter>
    </div>
  );
}

export default DeleteConfirm;
