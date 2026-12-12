import { Show } from "solid-js";
import { cn } from "../lib/utils";

type FailureMessageProps = {
  visible: boolean;
  class?: string;
  children: string;
};

function FailureMessage(props: FailureMessageProps) {
  return (
    <Show when={props.visible}>
      <p
        role="alert"
        class={cn("text-xs/4.5 text-destructive-soft", props.class)}
      >
        {props.children}
      </p>
    </Show>
  );
}

export default FailureMessage;
