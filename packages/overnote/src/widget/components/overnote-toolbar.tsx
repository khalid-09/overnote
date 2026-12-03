import { useShortcut } from "@ui-sdk/solid/shortcuts";
import { createEffect, createSignal, For, Show } from "solid-js";
import { type Anchor, anchorAt } from "../lib/anchor";
import { capturePageClicks } from "../lib/capture-page-clicks";
import { type Comment, createComment, editComment } from "../lib/comment";
import CommentHint from "./comment-hint";
import CommentComposer from "./comment-composer";
import CommentPin from "./comment-pin";
import CommentThread from "./comment-thread";
import CommentToggle from "./comment-toggle";
import Toolbar from "./ui/toolbar";

function OvernoteToolbar() {
  const [commenting, setCommenting] = createSignal(false);
  // Keyboard changes skip animation: they're repeated all day.
  const [instant, setInstant] = createSignal(false);
  const [draft, setDraft] = createSignal<Anchor>();
  const [comments, setComments] = createSignal<Comment[]>([]);

  const [openId, setOpenId] = createSignal<string>();
  const openComment = () => comments().find(({ id }) => id === openId());

  const toggleThread = (id: string) => {
    setDraft(undefined);
    setOpenId(openId() === id ? undefined : id);
  };

  const changeCommenting = (on: boolean, fromKeyboard: boolean) => {
    setInstant(fromKeyboard);
    setCommenting(on);
    if (!on) {
      setDraft(undefined);
      setOpenId(undefined);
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
          // The first click away only closes an open comment.
          if (openId()) setOpenId(undefined);
          else setDraft(anchorAt(event));
        })
      : () => {},
  );

  return (
    <>
      <Show when={commenting()}>
        <For each={comments()}>
          {(comment) => (
            <CommentPin
              anchor={comment.anchor}
              body={comment.body}
              open={openId() === comment.id}
              onToggle={() => toggleThread(comment.id)}
            />
          )}
        </For>
      </Show>
      <Show when={draft()}>{(anchor) => <CommentPin anchor={anchor()} />}</Show>
      <CommentComposer
        anchor={draft()}
        onSubmit={(body) => {
          const anchor = draft();
          if (anchor)
            setComments((list) => [...list, createComment(anchor, body)]);
          setDraft(undefined);
        }}
        onDiscard={() => setDraft(undefined)}
      />
      <CommentThread
        comment={openComment()}
        onClose={() => setOpenId(undefined)}
        onEdit={(id, body) =>
          setComments((list) =>
            list.map((comment) =>
              comment.id === id ? editComment(comment, body) : comment,
            ),
          )
        }
        onDelete={(id) => {
          setComments((list) => list.filter((comment) => comment.id !== id));
          setOpenId(undefined);
        }}
      />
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
