import { createMemo, createSignal, Show } from "solid-js";
import type { Author } from "../../domain/author";
import type { CommentId } from "../../domain/comment";
import { hasPin } from "../lib/comment";
import { threadGroup } from "../lib/thread-group";
import { cn } from "../lib/utils";
import type { Comment, ReplyActions, Trail } from "../types";
import CommentThread from "./comment-thread";
import InboxIcon from "./icons/inbox-icon";
import InboxList from "./inbox-list";
import { buttonVariants } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Tabs, TabsList, TabsPanel, TabsTab } from "./ui/tabs";
import { ToolbarButton, ToolbarSeparator } from "./ui/toolbar";

type InboxProps = {
  you: Author;
  comments: readonly Comment[];
  /** What the list and the card open above. */
  toolbar: Element | undefined;
  open: boolean;
  openId: CommentId | undefined;
  trail: Trail | undefined;
  onOpenChange: (open: boolean) => void;
  onOpen: (id: CommentId | undefined, trail?: Trail) => void;
  onEdit: (id: CommentId, body: string) => Promise<void>;
  onResolve: (id: CommentId, resolved: boolean) => Promise<void>;
  onDelete: (id: CommentId) => Promise<void>;
  replies: ReplyActions;
};

type InboxTab = "open" | "resolved";

const listedAt = ({ createdAt, resolvedAt }: Comment): number =>
  (resolvedAt ?? createdAt).epochMilliseconds;

const newestFirst = (comments: Comment[]): Comment[] => {
  comments.sort((a, b) => listedAt(b) - listedAt(a));
  return comments;
};

/** Every comment on the page, and the card of one that has no pin to sit by. */
function Inbox(props: InboxProps) {
  const [tab, setTab] = createSignal<InboxTab>("open");
  const [lastRead, setLastRead] = createSignal<CommentId>();

  const open = createMemo(() =>
    newestFirst(props.comments.filter(({ resolvedAt }) => !resolvedAt)),
  );
  const resolved = createMemo(() =>
    newestFirst(props.comments.filter(({ resolvedAt }) => resolvedAt)),
  );

  const label = () => {
    const count = open().length;
    if (count === 0) return "Inbox";
    return `Inbox, ${count} open ${count === 1 ? "comment" : "comments"}`;
  };

  const reading = createMemo(() => {
    const comment = props.comments.find(({ id }) => id === props.openId);
    return comment && !hasPin(comment) ? comment : undefined;
  });

  const select = (list: readonly Comment[], picked: CommentId) =>
    props.onOpen(picked, {
      ids: list.map(({ id }) => id),
      onBack: (from) => {
        setLastRead(from);
        props.onOpenChange(true);
      },
    });

  return (
    <>
      <ToolbarSeparator />
      <Popover
        open={props.open}
        onOpenChange={(next, { reason }) => {
          // Page clicks are handled by the toolbar, or closing here first would
          // make the same click start a new comment.
          if (reason === "outside-press" || reason === "focus-out") return;
          if (!next) setLastRead(undefined);
          props.onOpenChange(next);
        }}
      >
        <PopoverTrigger
          render={(trigger) => <ToolbarButton {...trigger} />}
          aria-label={label()}
          class={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "relative size-9",
          )}
        >
          <InboxIcon />
          <Show when={open().length > 0}>
            <span
              aria-hidden="true"
              class="absolute inset-e-px top-0.5 h-4 min-w-4 rounded-full bg-brand px-1 text-center text-[10px]/4 font-semibold text-white ring-2 ring-neutral-950"
            >
              {open().length > 99 ? "99+" : open().length}
            </span>
          </Show>
        </PopoverTrigger>
        <PopoverContent
          anchor={props.toolbar ?? null}
          side="top"
          align="center"
          initialFocus={lastRead() ? "[data-current]" : "content"}
          aria-label="Inbox"
          class="flex max-h-(--available-height) w-85 max-w-[calc(100%-16px)] flex-col overflow-hidden"
        >
          <Tabs
            value={tab()}
            onValueChange={(next) => {
              if (next) setTab(next);
            }}
            class="flex min-h-0 flex-col"
          >
            <TabsList
              aria-label="Comments on this page"
              class="shrink-0 border-be border-separator px-2.5 py-2"
            >
              <TabsTab value="open">
                Open
                <span class="text-muted-foreground tabular-nums">
                  {open().length}
                </span>
              </TabsTab>
              <TabsTab value="resolved">
                Resolved
                <span class="text-muted-foreground tabular-nums">
                  {resolved().length}
                </span>
              </TabsTab>
            </TabsList>
            <div class="max-h-79 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto">
              <TabsPanel value="open">
                <InboxList
                  comments={open()}
                  current={lastRead()}
                  emptyTitle="No open comments"
                  emptyDescription="Click anywhere on the page to leave one."
                  onSelect={(id) => select(open(), id)}
                />
              </TabsPanel>
              <TabsPanel value="resolved">
                <InboxList
                  comments={resolved()}
                  current={lastRead()}
                  emptyTitle="Nothing resolved yet"
                  emptyDescription="Resolved comments on this page show here."
                  onSelect={(id) => select(resolved(), id)}
                />
              </TabsPanel>
            </div>
          </Tabs>
        </PopoverContent>
      </Popover>
      <CommentThread
        you={props.you}
        comment={reading()}
        toolbar={props.toolbar}
        group={threadGroup(
          props.comments,
          props.trail,
          props.openId,
          props.onOpen,
        )}
        onClose={() => props.onOpen(undefined)}
        onEdit={props.onEdit}
        onResolve={props.onResolve}
        onDelete={props.onDelete}
        replies={props.replies}
      />
    </>
  );
}

export default Inbox;
