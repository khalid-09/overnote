import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import type { CommentId } from "../../domain/comment";
import { createPinSide } from "../lib/create-pin-side";
import type { Comment } from "../types";
import CommentListItem from "./comment-list-item";
import { DropdownMenu, DropdownMenuContent } from "./ui/dropdown-menu";

type CommentListProps = {
  /** Newest first, as the list shows them. */
  comments: Comment[];
  label: string;
  title: string;
  description?: string;
  /** What the list sits above. Without it, it sits beside its button. */
  toolbar?: Element | undefined;
  open: boolean;
  /** The comment last read, marked when coming back to the list. */
  current: CommentId | undefined;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: CommentId) => void;
  /** The button that opens the list. */
  children: JSX.Element;
};

function CommentList(props: CommentListProps) {
  const [list, setList] = createSignal<HTMLElement>();
  const pinSide = createPinSide();

  return (
    <DropdownMenu
      open={props.open}
      onOpenChange={(open) => props.onOpenChange(open)}
      // The menu starts on its first row, which may not be the one last read.
      onOpenChangeComplete={(open) => {
        if (open) list()?.querySelector<HTMLElement>("[data-current]")?.focus();
      }}
      onAction={(value) => {
        const picked = props.comments.find(({ id }) => String(id) === value);
        if (picked) props.onSelect(picked.id);
      }}
    >
      {props.children}
      <DropdownMenuContent
        ref={setList}
        aria-label={props.label}
        anchor={props.toolbar ?? null}
        side={props.toolbar ? "top" : pinSide()}
        align={props.toolbar ? "center" : "start"}
        sideOffset={8}
        class="flex max-h-(--available-height) w-85 max-w-[calc(100%-16px)] flex-col overflow-hidden rounded-2xl p-0 shadow-lg"
      >
        <div
          aria-hidden="true"
          class="shrink-0 border-be border-separator px-4 py-3 text-[13px]/5 font-semibold text-white"
        >
          <p>{props.title}</p>
          <Show when={props.description}>
            <p class="text-xs/4.5 font-normal text-muted-foreground">
              {props.description}
            </p>
          </Show>
        </div>
        <div class="max-h-79 scrollbar-thin scrollbar-thumb-scrollbar scrollbar-track-transparent overflow-y-auto py-1">
          <For each={props.comments}>
            {(comment) => (
              <CommentListItem
                comment={comment}
                current={comment.id === props.current}
              />
            )}
          </For>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CommentList;
