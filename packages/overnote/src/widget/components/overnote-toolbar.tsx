import { useShortcut } from "@ui-sdk/solid/shortcuts";
import { createSignal } from "solid-js";
import CommentToggle from "./comment-toggle";
import Toolbar from "./ui/toolbar";

function OvernoteToolbar() {
  const [commenting, setCommenting] = createSignal(false);

  // UI SDK skips keys typed into the page's own fields, keys another
  // script already handled, and IME composition.
  useShortcut("c", () => setCommenting((on) => !on), {
    description: "Toggle comment mode",
  });

  useShortcut("escape", () => setCommenting(false), {
    when: commenting,
    description: "Leave comment mode",
  });

  return (
    <Toolbar
      aria-label="Overnote"
      class="fixed bottom-7 left-1/2 z-2147483647 -translate-x-1/2 cursor-default rounded-full border border-white/10 bg-[rgb(10_10_10/0.92)] p-1 font-sans shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] backdrop-blur-md"
    >
      <CommentToggle
        commenting={commenting()}
        onCommentingChange={setCommenting}
      />
    </Toolbar>
  );
}

export default OvernoteToolbar;
