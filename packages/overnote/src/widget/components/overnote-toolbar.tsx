import { useShortcut } from "@ui-sdk/solid/shortcuts";
import { createEffect, createSignal, Loading, Show } from "solid-js";
import type { CommentId } from "../../domain/comment";
import { anchorAt } from "../lib/comment";
import { capturePageClicks } from "../lib/capture-page-clicks";
import { createComments } from "../lib/create-comments";
import type { Anchor } from "../types";
import CommentHint from "./comment-hint";
import CommentLayer from "./comment-layer";
import CommentComposer from "./comment-composer";
import CommentPin from "./comment-pin";
import CommentToggle from "./comment-toggle";
import { Toolbar } from "./ui/toolbar";

function OvernoteToolbar() {
  const [commenting, setCommenting] = createSignal(false);
  // Keyboard changes skip animation: they're repeated all day.
  const [instant, setInstant] = createSignal(false);
  const [draft, setDraft] = createSignal<Anchor>();
  const { comments, add, edit, remove } = createComments();

  // At most one is set: a comment's card, or a group's list.
  const [openId, setOpenId] = createSignal<CommentId>();
  const [listId, setListId] = createSignal<CommentId>();

  const showComment = (id: CommentId | undefined) => {
    setDraft(undefined);
    setListId(undefined);
    setOpenId(id);
  };

  // Closing a list leaves the card be: picking a row opens the card first.
  const showList = (id: CommentId | undefined) => {
    if (id !== undefined) {
      setDraft(undefined);
      setOpenId(undefined);
    }
    setListId(id);
  };

  const changeCommenting = (on: boolean, fromKeyboard: boolean) => {
    setInstant(fromKeyboard);
    setCommenting(on);
    if (!on) {
      showComment(undefined);
    }
  };

  // UI SDK already ignores keys typed into fields and IME composition.
  useShortcut("c", () => changeCommenting(!commenting(), true), {
    description: "Toggle comment mode",
  });

  useShortcut(
    "escape",
    () => {
      if (openId()) setOpenId(undefined);
      else if (listId()) setListId(undefined);
      else if (draft()) setDraft(undefined);
      else changeCommenting(false, true);
    },
    {
      when: commenting,
      description: "Close the comment or draft, or leave comment mode",
    },
  );

  createEffect(commenting, (on) => {
    const root = document.documentElement;
    root.toggleAttribute("data-overnote-commenting", on);
    return () => root.removeAttribute("data-overnote-commenting");
  });

  createEffect(commenting, (on) =>
    on
      ? capturePageClicks((event) => {
          // The first click away only closes what's open.
          if (openId() || listId()) showComment(undefined);
          else setDraft(anchorAt(event));
        })
      : () => {},
  );

  return (
    <>
      {/* A boundary made after this Show waits alone. One already on screen
          would hold back comment mode itself until the comments arrive. */}
      <Show when={commenting()}>
        <Loading>
          <CommentLayer
            comments={comments}
            openId={openId()}
            listId={listId()}
            onOpen={showComment}
            onList={showList}
            onEdit={edit}
            onDelete={async (id) => {
              await remove(id);
              showComment(undefined);
            }}
          />
        </Loading>
      </Show>
      <Show when={draft()}>{(anchor) => <CommentPin anchor={anchor()} />}</Show>
      <CommentComposer
        anchor={draft()}
        onSubmit={async (body) => {
          const anchor = draft();
          if (anchor) await add(anchor, body);
          setDraft(undefined);
        }}
        onDiscard={() => setDraft(undefined)}
      />
      <CommentHint visible={commenting()} instant={instant()} />
      <Toolbar
        aria-label="Overnote"
        class="fixed inset-x-0 bottom-7 z-2147483647 mx-auto"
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
