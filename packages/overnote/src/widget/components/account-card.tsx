import type { JSX } from "@solidjs/web";
import CardHeader from "./card-header";
import { Dialog, DialogContent } from "./ui/dialog";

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
        <CardHeader title={props.title} description={props.description} />
        <div class="px-4 pbs-3.5 pbe-4">{props.children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default AccountCard;
