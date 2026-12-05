import { createSignal } from "solid-js";
import { type Anchor, pinBox } from "../lib/comment";
import ArrowUpIcon from "./icons/arrow-up-icon";
import { Button } from "./ui/button";
import { Popover, PopoverContent } from "./ui/popover";
import { Textarea } from "./ui/textarea";

type CommentComposerProps = {
  /** Opens the composer at this pin; undefined closes it. */
  anchor: Anchor | undefined;
  onSubmit: (body: string) => void;
  onDiscard: () => void;
};

function CommentComposer(props: CommentComposerProps) {
  const [body, setBody] = createSignal("");
  const empty = () => body().trim() === "";

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.anchor);

  const submit = () => {
    if (!empty()) props.onSubmit(body().trim());
  };

  // Stays mounted so opening moves focus into it and closing can animate out:
  // a popover that's open as it mounts is treated as open on page load.
  return (
    <Popover
      open={props.anchor !== undefined}
      onOpenChange={(open) => {
        if (!open) props.onDiscard();
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setBody("");
      }}
    >
      <PopoverContent anchor={pin} aria-label="New comment" class="w-72 p-2">
        <form
          class="flex items-end gap-1"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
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
              submit();
            }}
          />
          <Button
            type="submit"
            size="icon"
            disabled={empty()}
            aria-label="Send comment"
          >
            <ArrowUpIcon />
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export default CommentComposer;
