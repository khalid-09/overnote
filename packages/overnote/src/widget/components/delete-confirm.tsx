import { focusCard } from "../lib/utils";
import { Button } from "./ui/button";
import { PopoverDescription, PopoverFooter, PopoverTitle } from "./ui/popover";

type DeleteConfirmProps = {
  onCancel: () => void;
  onConfirm: () => void;
};

function DeleteConfirm(props: DeleteConfirmProps) {
  return (
    <div class="mbs-2.5">
      <PopoverTitle>Delete this comment?</PopoverTitle>
      <PopoverDescription>This can't be undone.</PopoverDescription>
      <PopoverFooter>
        <Button
          // A frame late, after the closing menu has put focus back itself.
          ref={(button: HTMLElement) =>
            requestAnimationFrame(() => button.focus())
          }
          variant="outline"
          onClick={({ currentTarget }) => {
            focusCard(currentTarget);
            props.onCancel();
          }}
        >
          Cancel
        </Button>
        <Button variant="destructive" onClick={() => props.onConfirm()}>
          Delete
        </Button>
      </PopoverFooter>
    </div>
  );
}

export default DeleteConfirm;
