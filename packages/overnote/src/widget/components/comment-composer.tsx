import { createSignal } from "solid-js";
import { pinBox } from "../lib/comment";
import { createAttempt } from "../lib/create-attempt";
import { createPinSide } from "../lib/create-pin-side";
import type { Anchor } from "../types";
import FailureMessage from "./failure-message";
import ArrowUpIcon from "./icons/arrow-up-icon";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";
import { Popover, PopoverContent } from "./ui/popover";
import { Textarea } from "./ui/textarea";

type CommentComposerProps = {
  anchor: Anchor | undefined;
  onSubmit: (body: string) => Promise<void>;
  onDiscard: () => void;
};

function CommentComposer(props: CommentComposerProps) {
  const [body, setBody] = createSignal("");
  const empty = () => body().trim() === "";
  const { failed, attempt, reset } = createAttempt();

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.anchor);
  const pinSide = createPinSide();

  // Enter presses the button, so the keyboard shows the same pending spinner.
  const [sendButton, setSendButton] = createSignal<HTMLElement>();

  // Stays mounted so opening moves focus into it and closing can animate out:
  // a popover that's open as it mounts is treated as open on page load.
  return (
    <Popover
      open={props.anchor !== undefined}
      onOpenChange={(open) => {
        if (!open) props.onDiscard();
      }}
      onOpenChangeComplete={(open) => {
        if (open) return;
        setBody("");
        reset();
      }}
    >
      <PopoverContent
        anchor={pin}
        side={pinSide()}
        aria-label="New comment"
        class="w-72 p-2"
      >
        <FailureMessage visible={failed()} class="px-2 pbs-1 pbe-1.5">
          Couldn't save. Try again.
        </FailureMessage>
        <form class="flex items-end gap-1">
          <Textarea
            variant="ghost"
            rows={1}
            value={body()}
            onValueChange={setBody}
            placeholder="Add a comment"
            aria-label="Comment"
            onKeyDown={(event) => {
              // Shift+Enter adds a line; Enter while composing picks an IME candidate.
              if (
                event.key !== "Enter" ||
                event.shiftKey ||
                event.isComposing
              ) {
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
            aria-label="Send comment"
            pendingAnnouncement="Sending"
            onClick={() => attempt(() => props.onSubmit(body().trim()))}
          >
            <ArrowUpIcon class="in-data-pending:hidden" />
            <SpinnerIcon class="hidden in-data-pending:block" />
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export default CommentComposer;
