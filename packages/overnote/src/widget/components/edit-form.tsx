import { createSignal, untrack } from "solid-js";
import { focusCard } from "../lib/utils";
import { Button } from "./ui/button";
import { PopoverFooter } from "./ui/popover";
import { Textarea } from "./ui/textarea";

type EditFormProps = {
  body: string;
  onCancel: () => void;
  onSave: (body: string) => void;
};

function EditForm(props: EditFormProps) {
  // Only the starting text: typing mustn't be overwritten.
  const [body, setBody] = createSignal(untrack(() => props.body));
  const empty = () => body().trim() === "";

  const cancel = (from: Element) => {
    focusCard(from);
    props.onCancel();
  };

  const save = (from: Element) => {
    if (empty()) return;
    focusCard(from);
    props.onSave(body().trim());
  };

  return (
    <form
      class="-mx-1 mbs-2.5"
      onSubmit={(event) => {
        event.preventDefault();
        save(event.currentTarget);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        // Cancels the edit only, leaving the card open.
        event.preventDefault();
        event.stopPropagation();
        cancel(event.currentTarget);
      }}
    >
      <Textarea
        // A frame late, after the closing menu has put focus back itself.
        ref={(field: HTMLTextAreaElement) =>
          requestAnimationFrame(() => {
            field.focus();
            field.setSelectionRange(field.value.length, field.value.length);
          })
        }
        value={body()}
        onValueChange={setBody}
        aria-label="Edit comment"
        onKeyDown={(event) => {
          // Shift+Enter adds a line; Enter while composing picks an IME candidate.
          if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
            return;
          }
          event.preventDefault();
          save(event.currentTarget);
        }}
      />
      <PopoverFooter class="mbs-2.5">
        <Button
          variant="outline"
          onClick={({ currentTarget }) => cancel(currentTarget)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={empty()}>
          Save
        </Button>
      </PopoverFooter>
    </form>
  );
}

export default EditForm;
