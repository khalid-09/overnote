import { createSignal } from "solid-js";
import { createAttempt } from "../lib/create-attempt";
import FailureMessage from "./failure-message";
import ArrowUpIcon from "./icons/arrow-up-icon";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";

type MessageFormProps = {
  label: string;
  placeholder: string;
  sendLabel: string;
  /** For a form that stays after sending, ready for another message. */
  clearOnSend?: boolean;
  onSubmit: (body: string) => Promise<void>;
};

function MessageForm(props: MessageFormProps) {
  const [body, setBody] = createSignal("");
  const empty = () => body().trim() === "";
  const { failed, attempt } = createAttempt();
  const [field, setField] = createSignal<HTMLTextAreaElement>();

  // Enter presses the button, so the keyboard shows the same pending spinner.
  const [sendButton, setSendButton] = createSignal<HTMLElement>();

  const send = async () => {
    await props.onSubmit(body().trim());
    if (!props.clearOnSend) return;
    setBody("");
    field()?.focus();
  };

  return (
    <>
      <FailureMessage visible={failed()} class="px-2 pbs-1 pbe-1.5">
        Couldn't save. Try again.
      </FailureMessage>
      <form class="flex items-end gap-1">
        <Textarea
          ref={setField}
          variant="ghost"
          rows={1}
          value={body()}
          onValueChange={setBody}
          placeholder={props.placeholder}
          aria-label={props.label}
          onKeyDown={(event) => {
            // Shift+Enter adds a line; Enter while composing picks an IME candidate.
            if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
              return;
            }
            event.preventDefault();
            sendButton()?.click();
          }}
        />
        <Button
          ref={setSendButton}
          size="icon"
          disabled={empty()}
          aria-label={props.sendLabel}
          pendingAnnouncement="Sending"
          onClick={() => attempt(send)}
        >
          <ArrowUpIcon class="in-data-pending:hidden" />
          <SpinnerIcon class="hidden in-data-pending:block" />
        </Button>
      </form>
    </>
  );
}

export default MessageForm;
