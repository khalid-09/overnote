import { useShortcut } from "@ui-sdk/solid/shortcuts";
import { createEffect, createSignal, Loading, onSettled, Show } from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { toServerAnchor } from "../lib/anchor";
import { anchorAt } from "../lib/comment";
import { capturePageClicks } from "../lib/capture-page-clicks";
import { onPageChange } from "../lib/on-page-change";
import { createComments } from "../lib/create-comments";
import type { Draft, Trail } from "../types";
import AccountMenu from "./account-menu";
import CommentHint from "./comment-hint";
import CommentLayer from "./comment-layer";
import CommentComposer from "./comment-composer";
import CommentPin from "./comment-pin";
import CommentToggle from "./comment-toggle";
import Inbox from "./inbox";
import PeopleCard from "./people-card";
import { Toolbar, ToolbarSeparator } from "./ui/toolbar";
import WelcomeCard from "./welcome-card";

type OvernoteToolbarProps = {
  author: Author;
  welcome: boolean;
  onWelcomeEnd: () => void;
  onLogOut: () => Promise<void>;
};

function OvernoteToolbar(props: OvernoteToolbarProps) {
  const [commenting, setCommenting] = createSignal(false);
  // Keyboard changes skip animation: they're repeated all day.
  const [instant, setInstant] = createSignal(false);
  const [draft, setDraft] = createSignal<Draft>();
  const [refused, setRefused] = createSignal(false);
  const [managing, setManaging] = createSignal(false);
  const [toolbar, setToolbar] = createSignal<HTMLElement>();
  const { comments, reload, add, edit, resolve, remove, replies } =
    createComments();

  // At most one is set: a comment's card, a group's list, or the inbox.
  const [openId, setOpenId] = createSignal<CommentId>();
  const [listId, setListId] = createSignal<CommentId>();
  const [inboxOpen, setInboxOpen] = createSignal(false);
  const [trail, setTrail] = createSignal<Trail>();

  const startDraft = (event: MouseEvent) => {
    const anchor = anchorAt(event);
    const saved = anchor && toServerAnchor(anchor);
    setRefused(!saved);
    // A refused click leaves an open draft be, so its text isn't lost.
    if (anchor && saved) setDraft({ anchor, saved });
  };

  const showComment = (id: CommentId | undefined, from?: Trail) => {
    if (id !== undefined) setRefused(false);
    setDraft(undefined);
    setListId(undefined);
    setInboxOpen(false);
    setTrail(from);
    setOpenId(id);
  };

  // Closing a list leaves the card be: picking a row opens the card first.
  const showList = (id: CommentId | undefined) => {
    if (id !== undefined) {
      setRefused(false);
      showComment(undefined);
    }
    setListId(id);
  };

  const showInbox = (open: boolean) => {
    if (open) {
      setRefused(false);
      showComment(undefined);
    }
    setInboxOpen(open);
  };

  const changeCommenting = (on: boolean, fromKeyboard: boolean) => {
    setInstant(fromKeyboard);
    setCommenting(on);
    props.onWelcomeEnd();
    if (on) {
      setManaging(false);
      setRefused(false);
      // Finds the elements that appeared since the comments were loaded.
      reload();
    } else showComment(undefined);
  };

  const deleteComment = async (id: CommentId) => {
    await remove(id);
    showComment(undefined);
  };

  // What's open belongs to the page being left.
  onSettled(() =>
    onPageChange(() => {
      setRefused(false);
      showComment(undefined);
    }),
  );

  // UI SDK already ignores keys typed into fields and IME composition.
  useShortcut("c", () => changeCommenting(!commenting(), true), {
    description: "Toggle comment mode",
  });

  useShortcut(
    "escape",
    () => {
      if (openId()) setOpenId(undefined);
      else if (listId()) setListId(undefined);
      else if (inboxOpen()) setInboxOpen(false);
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
          if (openId() || listId() || inboxOpen()) showComment(undefined);
          else startDraft(event);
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
            you={props.author}
            comments={comments}
            openId={openId()}
            listId={listId()}
            trail={trail()}
            onOpen={showComment}
            onList={showList}
            onEdit={edit}
            onResolve={resolve}
            onDelete={deleteComment}
            replies={replies}
          />
        </Loading>
      </Show>
      <Show when={draft()}>
        {(current) => <CommentPin anchor={current().anchor} />}
      </Show>
      <CommentComposer
        anchor={draft()?.anchor}
        onSubmit={async (body) => {
          const saved = draft()?.saved;
          if (saved) await add(saved, body);
          setDraft(undefined);
        }}
        onDiscard={() => setDraft(undefined)}
      />
      <CommentHint
        visible={commenting()}
        refused={refused()}
        instant={instant()}
      />
      <Show when={props.welcome}>
        <WelcomeCard
          author={props.author}
          onStart={() => changeCommenting(true, false)}
          onClose={props.onWelcomeEnd}
        />
      </Show>
      <Show when={managing()}>
        <PeopleCard
          youId={props.author.id}
          onClose={() => setManaging(false)}
        />
      </Show>
      <Toolbar
        ref={setToolbar}
        aria-label="Overnote"
        class="fixed inset-x-0 bottom-7 z-2147483647 mx-auto"
      >
        <CommentToggle
          commenting={commenting()}
          instant={instant()}
          onCommentingChange={changeCommenting}
        />
        <Show when={commenting()}>
          <Loading>
            <Inbox
              you={props.author}
              comments={comments}
              toolbar={toolbar()}
              open={inboxOpen()}
              openId={openId()}
              trail={trail()}
              onOpenChange={showInbox}
              onOpen={showComment}
              onEdit={edit}
              onResolve={resolve}
              onDelete={deleteComment}
              replies={replies}
            />
          </Loading>
        </Show>
        <ToolbarSeparator />
        <AccountMenu
          author={props.author}
          onOpen={() => {
            props.onWelcomeEnd();
            setManaging(false);
            setInboxOpen(false);
          }}
          onPeople={() => {
            changeCommenting(false, false);
            setManaging(true);
          }}
          onLogOut={props.onLogOut}
        />
      </Toolbar>
    </>
  );
}

export default OvernoteToolbar;
