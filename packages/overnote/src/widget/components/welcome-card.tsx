import { firstName, initials } from "../lib/author";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";

type WelcomeCardProps = {
  name: string;
  onStart: () => void;
  onClose: () => void;
};

/** Greets a reviewer above the toolbar, which they can already use. */
function WelcomeCard(props: WelcomeCardProps) {
  return (
    <Dialog
      open
      modal={false}
      closeOnOutsidePress
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      {/* On the button, Space would start commenting instead of scrolling. */}
      <DialogContent
        initialFocus="content"
        class="fixed inset-x-0 bottom-21.5 mx-auto w-85 max-w-[calc(100vw-32px)] p-4"
      >
        <div class="flex gap-2.5">
          <Avatar aria-hidden="true">
            <AvatarFallback>{initials(props.name)}</AvatarFallback>
          </Avatar>
          <div class="min-w-0 pbs-0.5 wrap-anywhere">
            <DialogTitle>
              Hi {firstName(props.name)}, tell us what you think
            </DialogTitle>
            <DialogDescription class="mbs-0.5">
              Click Comment, then click anything on the page. Your comments show
              as {props.name}.
            </DialogDescription>
          </div>
        </div>
        <div class="flex justify-end pbs-3.5">
          <Button onClick={() => props.onStart()}>Start Commenting</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default WelcomeCard;
