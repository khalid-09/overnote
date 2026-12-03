import { Popover, PopoverContent } from "@ui-sdk/solid/popover";
import { Textarea } from "@ui-sdk/solid/textarea";
import { createSignal } from "solid-js";
import { type Anchor, pinBox } from "../lib/anchor";

type CommentComposerProps = {
  /** Opens the composer at this pin; undefined closes it. */
  anchor: Anchor | undefined;
  onSubmit: (body: string) => void;
  onDiscard: () => void;
};

function CommentComposer(props: CommentComposerProps) {
  const [body, setBody] = createSignal("");
  const empty = () => body().trim() === "";

  // Made once: inline in the JSX, every read would make a new box at 0,0.
  const pin = pinBox(() => props.anchor);

  const submit = () => {
    if (!empty()) props.onSubmit(body().trim());
  };

  // Stays mounted so opening moves focus into it and closing can animate out:
  // a popover that's open as it mounts is treated as open on page load.
  return (
    <Popover
      open={props.anchor !== undefined}
      onOpenChange={(open) => {
        if (!open) props.onDiscard();
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setBody("");
      }}
    >
      <PopoverContent
        // Lines up with the pin's top edge.
        anchor={pin}
        side="right"
        align="start"
        sideOffset={8}
        aria-label="New comment"
        class="w-72 origin-(--transform-origin) cursor-default rounded-3xl border border-white/10 bg-[#171717] p-2 font-sans text-white shadow-[0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:scale-100"
      >
        <form
          class="flex items-end gap-1"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <Textarea
            autoResize
            rows={1}
            value={body()}
            onValueChange={setBody}
            placeholder="Add a comment"
            aria-label="Comment"
            class="max-h-40 min-h-8 flex-1 cursor-text resize-none bg-transparent px-2 py-1.5 text-[13px]/5 text-white/92 outline-none placeholder:text-white/40"
            onKeyDown={(event) => {
              // Shift+Enter adds a line; Enter while composing picks an IME candidate.
              if (
                event.key !== "Enter" ||
                event.shiftKey ||
                event.isComposing
              ) {
                return;
              }
              event.preventDefault();
              submit();
            }}
          />
          <button
            type="submit"
            disabled={empty()}
            aria-label="Send comment"
            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-950 transition-[background-color,color,scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus enabled:active:scale-95 disabled:bg-white/10 disabled:text-white/30"
          >
            <svg
              aria-hidden="true"
              class="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m5 12 7-7 7 7" />
              <path d="M12 19V5" />
            </svg>
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export default CommentComposer;
