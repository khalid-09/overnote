"use client";

import { ArrowUpIcon } from "lucide-react";
import { useState } from "react";

// The card is already in view, so focusing it must not scroll the page.
const focusField = (field: HTMLTextAreaElement | null) =>
  field?.focus({ preventScroll: true });

type ComposerProps = {
  onSend: (body: string) => void;
};

function Composer({ onSend }: ComposerProps) {
  const [body, setBody] = useState("");
  const text = body.trim();

  const send = () => {
    if (text) onSend(text);
  };

  return (
    <form
      className="flex items-end gap-1 p-2"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        ref={focusField}
        rows={1}
        maxLength={200}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          if (event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        aria-label="Comment"
        placeholder="Add a comment"
        className="field-sizing-content max-h-32 min-h-8 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-white outline-none placeholder:text-white/62 max-sm:text-base/5"
      />
      <button
        type="submit"
        aria-label="Send comment"
        disabled={!text}
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-950 transition-[scale] duration-150 hover:bg-white/90 active:scale-97 disabled:bg-white/10 disabled:text-white/30"
      >
        <ArrowUpIcon aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}

export default Composer;
