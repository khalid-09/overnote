import { createSignal } from "solid-js";
import { createCopy } from "../lib/create-copy";
import CardHeader from "./card-header";
import FailureMessage from "./failure-message";
import { Button } from "./ui/button";

type LinkReadyProps = {
  title: string;
  description: string;
  link: string;
};

function LinkReady(props: LinkReadyProps) {
  const { copied, copy } = createCopy();
  const [refused, setRefused] = createSignal(false);

  return (
    <>
      <CardHeader title={props.title} description={props.description} />
      <div class="px-4 pbs-3.5 pbe-4">
        <div class="flex h-10 items-center gap-2 rounded-full border border-input bg-field ps-3 pe-1.25">
          {/* One click selects all of it, for when copying is refused. */}
          <span class="min-w-0 flex-1 cursor-text truncate text-xs text-foreground select-all">
            {props.link}
          </span>
          <Button
            variant={copied() ? "outline" : "default"}
            onClick={async () => {
              setRefused(!(await copy(props.link)));
            }}
          >
            {copied() ? "Copied" : "Copy Link"}
          </Button>
        </div>
        <FailureMessage visible={refused()} class="mbs-2">
          Couldn't copy. Click the link to select it, then copy it.
        </FailureMessage>
        <span role="status" class="sr-only">
          {copied() ? "Link copied" : ""}
        </span>
      </div>
    </>
  );
}

export default LinkReady;
