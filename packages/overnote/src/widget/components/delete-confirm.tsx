import { createSignal, onSettled } from "solid-js";
import { createAttempt } from "../lib/create-attempt";
import { focusCard } from "../lib/utils";
import FailureMessage from "./failure-message";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { PopoverDescription, PopoverFooter, PopoverTitle } from "./ui/popover";

type DeleteConfirmProps = {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
};

function DeleteConfirm(props: DeleteConfirmProps) {
  const { failed, attempt } = createAttempt();
  const [cancelButton, setCancelButton] = createSignal<HTMLElement>();

  onSettled(() => cancelButton()?.focus());

  return (
    <div class="mbs-2.5">
      <PopoverTitle>{props.title}</PopoverTitle>
      <PopoverDescription>{props.description}</PopoverDescription>
      <FailureMessage visible={failed()} class="mbs-2">
        Couldn't delete. Try again.
      </FailureMessage>
      <PopoverFooter>
        <Button
          ref={setCancelButton}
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
