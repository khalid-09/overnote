import { useShortcut } from "@ui-sdk/solid/shortcuts";
import { createEffect, createSignal } from "solid-js";
import CommentHint from "./comment-hint";
import CommentToggle from "./comment-toggle";
import Toolbar from "./ui/toolbar";

function OvernoteToolbar() {
  const [commenting, setCommenting] = createSignal(false);
  // Changes made from the keyboard skip their animation: people repeat
  // them all day, and animating them makes the toolbar feel slow.
  const [instant, setInstant] = createSignal(false);

  const changeCommenting = (on: boolean, fromKeyboard: boolean) => {
    setInstant(fromKeyboard);
    setCommenting(on);
  };

  // UI SDK skips keys typed into the page's own fields, keys another
  // script already handled, and IME composition.
  useShortcut("c", () => changeCommenting(!commenting(), true), {
    description: "Toggle comment mode",
  });

  useShortcut("escape", () => changeCommenting(false, true), {
    when: commenting,
    description: "Leave comment mode",
  });

  // Turns on the comment cursor (PAGE_STYLES in mount.tsx). The cleanup
  // runs when comment mode turns off and when the toolbar unmounts.
  createEffect(commenting, (on) => {
    const root = document.documentElement;
    root.toggleAttribute("data-overnote-commenting", on);
    return () => root.removeAttribute("data-overnote-commenting");
  });

  return (
    <>
      <CommentHint visible={commenting()} instant={instant()} />
      <Toolbar
        aria-label="Overnote"
        class="fixed inset-x-0 bottom-7 z-2147483647 mx-auto w-fit cursor-default rounded-full border border-white/10 bg-[rgb(10_10_10/0.92)] p-1 font-sans shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.2),0_10px_28px_rgb(0_0_0/0.18)] backdrop-blur-md"
      >
        <CommentToggle
          commenting={commenting()}
          instant={instant()}
          onCommentingChange={changeCommenting}
        />
      </Toolbar>
    </>
  );
}

export default OvernoteToolbar;
