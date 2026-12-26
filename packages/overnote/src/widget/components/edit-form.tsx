import { createSignal, onSettled, untrack } from "solid-js";
import { createAttempt } from "../lib/create-attempt";
import { focusCard } from "../lib/utils";
import FailureMessage from "./failure-message";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { PopoverFooter } from "./ui/popover";
import { Textarea } from "./ui/textarea";

type EditFormProps = {
  label: string;
  body: string;
  onCancel: () => void;
  onSave: (body: string) => Promise<void>;
};

function EditForm(props: EditFormProps) {
  // Only the starting text: typing mustn't be overwritten.
  const [body, setBody] = createSignal(untrack(() => props.body));
  const empty = () => body().trim() === "";
  const { failed, attempt } = createAttempt();

  const cancel = (from: Element) => {
    focusCard(from);
    props.onCancel();
  };

  const [field, setField] = createSignal<HTMLTextAreaElement>();

  onSettled(() => {
    const { length } = body();
    field()?.focus();
    field()?.setSelectionRange(length, length);
  });

  // Enter presses the button, so the keyboard shows the same pending spinner.
  const [saveButton, setSaveButton] = createSignal<HTMLElement>();

  return (
    <form
      class="-mx-1 mbs-2.5"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        // Cancels the edit only, leaving the card open.
        event.preventDefault();
        event.stopPropagation();
        cancel(event.currentTarget);
      }}
    >
      <Textarea
        ref={setField}
        value={body()}
        onValueChange={setBody}
        aria-label={props.label}
        onKeyDown={(event) => {
          // Shift+Enter adds a line; Enter while composing picks an IME candidate.
          if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
            return;
          }
          event.preventDefault();
          saveButton()?.click();
        }}
      />
      <FailureMessage visible={failed()} class="mbs-2 px-1">
        Couldn't save. Try again.
      </FailureMessage>
      <PopoverFooter class="mbs-2.5">
        <Button
          variant="outline"
          onClick={({ currentTarget }) => cancel(currentTarget)}
        >
          Cancel
        </Button>
        <Button
          ref={setSaveButton}
          class="relative"
          disabled={empty()}
          pendingAnnouncement="Saving"
          onClick={({ currentTarget }) => {
            focusCard(currentTarget);
            return attempt(() => props.onSave(body().trim()));
          }}
        >
          <span class="in-data-pending:invisible">Save</span>
          <SpinnerIcon class="absolute hidden in-data-pending:block" />
        </Button>
      </PopoverFooter>
    </form>
  );
}

export default EditForm;
