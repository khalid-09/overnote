import type { AccountEntry } from "../types";
import CommentIcon from "./icons/comment-icon";
import { Button } from "./ui/button";
import { Toolbar, ToolbarButton } from "./ui/toolbar";

type EntryButtonProps = {
  entry: AccountEntry;
  onOpen: () => void;
};

/** Stands where the toolbar goes, to bring back a card that was closed. */
function EntryButton(props: EntryButtonProps) {
  return (
    <Toolbar
      aria-label="Overnote"
      class="fixed inset-x-0 bottom-7 z-2147483647 mx-auto"
    >
      <ToolbarButton
        render={(button) => <Button {...button} variant="ghost" size="lg" />}
        onClick={() => props.onOpen()}
      >
        <CommentIcon class="-rotate-90" />
        {props.entry === "setup" ? "Set Up" : "Log In"}
      </ToolbarButton>
    </Toolbar>
  );
}

export default EntryButton;
