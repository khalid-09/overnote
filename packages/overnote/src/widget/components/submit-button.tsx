import { Show } from "solid-js";
import SpinnerIcon from "./icons/spinner-icon";
import { Button } from "./ui/button";

type SubmitButtonProps = {
  pending: boolean;
  children: string;
};

function SubmitButton(props: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      class="relative mbs-0.5 w-full"
      disabled={props.pending}
      focusableWhenDisabled
    >
      <span class={props.pending ? "opacity-0" : undefined}>
        {props.children}
      </span>
      <Show when={props.pending}>
        <SpinnerIcon class="absolute" />
      </Show>
    </Button>
  );
}

export default SubmitButton;
