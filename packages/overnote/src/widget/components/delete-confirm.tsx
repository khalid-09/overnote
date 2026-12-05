import { CARD_BUTTON, CARD_CANCEL_BUTTON, cn, focusCard } from "../lib/utils";

type DeleteConfirmProps = {
  onCancel: () => void;
  onConfirm: () => void;
};

function DeleteConfirm(props: DeleteConfirmProps) {
  return (
    <div class="mbs-2.5">
      <p class="text-[13px]/5 font-semibold text-white/92">
        Delete this comment?
      </p>
      <p class="mbs-0.5 text-xs/4.5 text-white/62">This can't be undone.</p>
      <div class="mbs-3 flex justify-end gap-2">
        <button
          // A frame late, after the closing menu has put focus back itself.
          ref={(button) => requestAnimationFrame(() => button.focus())}
          type="button"
          class={cn(CARD_BUTTON, CARD_CANCEL_BUTTON)}
          onClick={({ currentTarget }) => {
            focusCard(currentTarget);
            props.onCancel();
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          class={cn(
            CARD_BUTTON,
            "bg-destructive px-3.5 font-semibold text-white hover:bg-destructive/90",
          )}
          onClick={() => props.onConfirm()}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default DeleteConfirm;
