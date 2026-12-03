import { Textarea } from "@ui-sdk/solid/textarea";
import { createSignal, untrack } from "solid-js";
import { CARD_BUTTON, CARD_CANCEL_BUTTON, cn, focusCard } from "../lib/utils";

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
        autoResize
        value={body()}
        onValueChange={setBody}
        aria-label="Edit comment"
        class="block max-h-40 min-h-17 w-full cursor-text resize-none rounded-xl border border-white/14 bg-white/6 px-2.5 py-2 text-[13px]/5 text-white/92 outline-hidden transition-[border-color,box-shadow] duration-150 ease-out focus:border-focus/60 focus:ring-3 focus:ring-focus/20"
        onKeyDown={(event) => {
          // Shift+Enter adds a line; Enter while composing picks an IME candidate.
          if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
            return;
          }
          event.preventDefault();
          save(event.currentTarget);
        }}
      />
      <div class="mbs-2.5 flex justify-end gap-2">
        <button
          type="button"
          class={cn(CARD_BUTTON, CARD_CANCEL_BUTTON)}
          onClick={({ currentTarget }) => cancel(currentTarget)}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={empty()}
          class={cn(
            CARD_BUTTON,
            "bg-white px-3.5 font-semibold text-neutral-950 disabled:cursor-default disabled:bg-white/10 disabled:text-white/30",
          )}
        >
          Save
        </button>
      </div>
    </form>
  );
}

export default EditForm;
