import { pinBox } from "../lib/comment";
import { createPinSide } from "../lib/create-pin-side";
import type { Anchor } from "../types";
import MessageForm from "./message-form";
import { Popover, PopoverContent } from "./ui/popover";

type CommentComposerProps = {
  anchor: Anchor | undefined;
  onSubmit: (body: string) => Promise<void>;
  onDiscard: () => void;
};

function CommentComposer(props: CommentComposerProps) {
  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.anchor);
  const pinSide = createPinSide();

  // Stays mounted so opening moves focus into it and closing can animate out:
  // a popover that's open as it mounts is treated as open on page load.
  return (
    <Popover
      open={props.anchor !== undefined}
      onOpenChange={(open) => {
        if (!open) props.onDiscard();
      }}
    >
      <PopoverContent
        anchor={pin}
        side={pinSide()}
        aria-label="New comment"
        class="w-72 p-2"
      >
        <MessageForm
          label="Comment"
          placeholder="Add a comment"
          sendLabel="Send comment"
          onSubmit={props.onSubmit}
        />
      </PopoverContent>
    </Popover>
  );
}

export default CommentComposer;
