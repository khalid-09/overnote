import { cn } from "../lib/utils";

type DeleteConfirmProps = {
  onCancel: () => void;
  onConfirm: () => void;
};

const BUTTON =
  "h-7 cursor-pointer rounded-full text-xs transition-[background-color,scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-95";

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
          class={cn(
            BUTTON,
            "border border-white/14 px-3 font-medium text-white/72 hover:bg-white/8",
          )}
          onClick={({ currentTarget }) => {
            // Keeps focus in the card as these buttons go away.
            currentTarget
              .closest<HTMLElement>('[data-slot="popover-content"]')
              ?.focus();
            props.onCancel();
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          class={cn(
            BUTTON,
            "bg-danger px-3.5 font-semibold text-white hover:bg-danger/90",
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
