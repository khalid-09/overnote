import { Show } from "solid-js";
import { createCopy } from "../lib/create-copy";
import CheckIcon from "./icons/check-icon";
import LinkIcon from "./icons/link-icon";
import { Button } from "./ui/button";

type CopyLinkButtonProps = {
  name: string;
  link: string;
  /** Runs when the browser won't copy, to show the link instead. */
  onRefused: () => void;
};

function CopyLinkButton(props: CopyLinkButtonProps) {
  const { copied, copy } = createCopy();

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Copy ${props.name}'s link`}
        onClick={async () => {
          if (!(await copy(props.link))) props.onRefused();
        }}
      >
        <Show when={copied()} fallback={<LinkIcon />}>
          <CheckIcon />
        </Show>
      </Button>
      <span role="status" class="sr-only">
        {copied() ? "Link copied" : ""}
      </span>
    </>
  );
}

export default CopyLinkButton;
