import { Match, Show, Switch } from "solid-js";
import type { Author } from "../../domain/author";
import type { Reply } from "../../domain/comment";
import { authorName, canDelete, canEdit } from "../lib/comment";
import { timeAgo } from "../lib/utils";
import CommentMenu from "./comment-menu";
import DeleteConfirm from "./delete-confirm";
import EditForm from "./edit-form";
import PersonAvatar from "./person-avatar";

type CommentReplyProps = {
  you: Author;
  reply: Reply;
  /** Off while something else in the card is being edited or deleted. */
  menu: boolean;
  editing: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCancel: () => void;
  onSave: (body: string) => Promise<void>;
  onRemove: () => Promise<void>;
};

function CommentReply(props: CommentReplyProps) {
  const time = (): string => {
    if (props.editing) return "Editing";
    const age = timeAgo(props.reply.createdAt.epochMilliseconds);
    return props.reply.editedAt === null ? age : `${age} · Edited`;
  };

  return (
    <li class="flex gap-2">
      <PersonAvatar
        id={props.reply.author?.id}
        name={authorName(props.reply)}
      />
      <div class="min-w-0 flex-1">
        <div class="flex h-5 items-center gap-2">
          <p class="truncate text-[13px]/5 font-semibold text-white">
            {authorName(props.reply)}
          </p>
          <p class="shrink-0 text-xs/5 text-muted-foreground">{time()}</p>
          <Show when={props.menu && canDelete(props.you, props.reply)}>
            <div class="ms-auto -me-1.5">
              <CommentMenu
                label="Reply options"
                canEdit={canEdit(props.you, props.reply)}
                onEdit={props.onEdit}
                onDelete={props.onDelete}
              />
            </div>
          </Show>
        </div>
        <Switch
          fallback={
            <p class="text-[13px]/5 wrap-break-word whitespace-pre-wrap text-foreground in-data-resolved:text-muted-foreground">
              {props.reply.body}
            </p>
          }
        >
          <Match when={props.editing}>
            <EditForm
              label="Edit reply"
              body={props.reply.body}
              onCancel={props.onCancel}
              onSave={props.onSave}
            />
          </Match>
          <Match when={props.deleting}>
            <DeleteConfirm
              title="Delete this reply?"
              description="This can't be undone."
              onCancel={props.onCancel}
              onConfirm={props.onRemove}
            />
          </Match>
        </Switch>
      </div>
    </li>
  );
}

export default CommentReply;
