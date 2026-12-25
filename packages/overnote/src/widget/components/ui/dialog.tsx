import {
  Dialog as DialogPrimitive,
  DialogClose as DialogClosePrimitive,
  DialogContent as DialogContentPrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogTitle as DialogTitlePrimitive,
} from "@ui-sdk/solid/dialog";
import { omit, type ComponentProps } from "solid-js";
import { cn } from "../../lib/utils";

function Dialog(props: ComponentProps<typeof DialogPrimitive>) {
  return <DialogPrimitive {...props} />;
}

function DialogContent(
  props: Omit<ComponentProps<typeof DialogContentPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <DialogContentPrimitive
      class={cn(
        "cursor-default rounded-2xl border border-border bg-popover font-sans text-popover-foreground shadow-lg outline-hidden",
        props.class,
      )}
      {...omit(props, "class")}
    />
  );
}

function DialogTitle(
  props: Omit<ComponentProps<typeof DialogTitlePrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <DialogTitlePrimitive
      class={cn("text-[13px]/5 font-semibold text-white", props.class)}
      {...omit(props, "class")}
    />
  );
}

function DialogDescription(
  props: Omit<ComponentProps<typeof DialogDescriptionPrimitive>, "class"> & {
    class?: string;
  },
) {
  return (
    <DialogDescriptionPrimitive
      class={cn("text-xs/4.5 text-pretty text-muted-foreground", props.class)}
      {...omit(props, "class")}
    />
  );
}

function DialogClose(props: ComponentProps<typeof DialogClosePrimitive>) {
  return <DialogClosePrimitive {...props} />;
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle };
