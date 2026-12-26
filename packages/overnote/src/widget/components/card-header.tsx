import { Show } from "solid-js";
import CloseIcon from "./icons/close-icon";
import { buttonVariants } from "./ui/button";
import { DialogClose, DialogDescription, DialogTitle } from "./ui/dialog";

type CardHeaderProps = {
  title: string;
  description?: string | undefined;
};

function CardHeader(props: CardHeaderProps) {
  return (
    <div class="flex items-start gap-2 ps-4 pe-2.5 pbs-3.5">
      <div class="min-w-0 flex-1 pbs-1 wrap-anywhere">
        <DialogTitle>{props.title}</DialogTitle>
        <Show when={props.description}>
          <DialogDescription>{props.description}</DialogDescription>
        </Show>
      </div>
      <DialogClose
        class={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label="Close"
      >
        <CloseIcon />
      </DialogClose>
    </div>
  );
}

export default CardHeader;
