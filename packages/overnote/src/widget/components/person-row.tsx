import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { initials } from "../lib/author";
import { Avatar, AvatarFallback } from "./ui/avatar";

type PersonRowProps = {
  name: string;
  isYou?: boolean;
  detail: string;
  /** What can be done with them, or their role. */
  children: JSX.Element;
};

function PersonRow(props: PersonRowProps) {
  return (
    <li class="flex min-h-11 items-center gap-2 py-1 ps-4 pe-2.5">
      <Avatar aria-hidden="true">
        <AvatarFallback>{initials(props.name)}</AvatarFallback>
      </Avatar>
      <div class="min-w-0 flex-1">
        <p class="truncate text-[13px]/4.5 font-medium text-white">
          {props.name}
          <Show when={props.isYou}>
            <span class="font-normal text-muted-foreground"> (you)</span>
          </Show>
        </p>
        <p class="truncate text-xs/4 text-muted-foreground">{props.detail}</p>
      </div>
      {props.children}
    </li>
  );
}

export default PersonRow;
