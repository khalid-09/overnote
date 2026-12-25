import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import CloseIcon from "./icons/close-icon";
import { buttonVariants } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";

type AccountCardProps = {
  title: string;
  description?: string;
  onClose: () => void;
  children: JSX.Element;
};

/** A card that sits where the toolbar goes, beside a page that stays usable. */
function AccountCard(props: AccountCardProps) {
  return (
    <Dialog
      open
      modal={false}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogContent
        initialFocus="input"
        class="fixed inset-x-0 bottom-7 mx-auto max-h-[calc(100dvh-56px)] w-85 max-w-[calc(100vw-32px)] scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto"
      >
        <div class="flex items-start gap-2 ps-4 pe-2.5 pbs-3.5">
          <div class="min-w-0 flex-1 pbs-1">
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
        <div class="px-4 pbs-3.5 pbe-4">{props.children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default AccountCard;
