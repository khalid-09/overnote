import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { cn } from "../lib/utils";
import ChevronIcon from "./icons/chevron-icon";
import { Button } from "./ui/button";
import { DialogTitle } from "./ui/dialog";

type PeopleHeaderProps = {
  title: string;
  onBack?: () => void;
  children?: JSX.Element;
};

function PeopleHeader(props: PeopleHeaderProps) {
  return (
    <div
      class={cn(
        "flex min-h-11 shrink-0 items-center gap-1 border-be border-separator py-2",
        props.onBack ? "ps-2.5 pe-4" : "ps-4 pe-3",
      )}
    >
      <Show when={props.onBack}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to people"
          onClick={() => props.onBack?.()}
        >
          <ChevronIcon />
        </Button>
      </Show>
      <DialogTitle class="flex-1">{props.title}</DialogTitle>
      {props.children}
    </div>
  );
}

export default PeopleHeader;
