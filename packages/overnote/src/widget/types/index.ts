import type { JSX } from "@solidjs/web";
import type {
  Comment as ServerComment,
  CommentId,
  CreateComment,
  ReplyId,
} from "../../domain/comment";
import type { Role } from "../../domain/person";

export type IconProps = JSX.SvgSVGAttributes<SVGSVGElement>;

export type ServerAnchor = CreateComment["anchor"];

export type Anchor = { element: Element; x: number; y: number };

export type Login = { email: string; password: string };

export type LoginResult = "done" | "wrong" | "too-many";

/** What came of creating an account. It's closed when the link is dead. */
export type AccountResult = "done" | "email-taken" | "closed";

/** What the button opens while nobody is logged in. */
export type AccountEntry = "setup" | "join" | "login";

export type AccountScreen =
  | AccountEntry
  | "created"
  | "reset"
  | "password-changed"
  | "dead-link";

export type JoinsAs = Role | "reviewer";

export type PeopleView =
  | "list"
  | "invite"
  | "link"
  | "invite-link"
  | "cancel-invite"
  | "reset"
  | "reset-link"
  | "remove"
  | "rename"
  | "new-link"
  | "turn-off";

/** A comment being written, with its anchor as it will be saved. */
export type Draft = { anchor: Anchor; saved: ServerAnchor };

/** A saved comment. It has no anchor when its element isn't on this page. */
export type Comment = Omit<ServerComment, "anchor"> & {
  anchor: Anchor | undefined;
  /** The text of the element it was left on. */
  anchorText: string;
};

export type PinnedComment = Comment & { anchor: Anchor };

/** The list a comment was opened from, and its place in it. */
export type ThreadGroup = {
  position: number;
  total: number;
  onBack: () => void;
  onStep: (by: 1 | -1) => void;
};

/**
 * The list a comment was opened from. It keeps its order and length while
 * reading, so resolving a comment doesn't take it out from under the reader.
 */
export type Trail = {
  ids: readonly CommentId[];
  onBack: (from: CommentId) => void;
};

export type ReplyActions = {
  add: (to: CommentId, body: string) => Promise<void>;
  edit: (to: CommentId, id: ReplyId, body: string) => Promise<void>;
  remove: (to: CommentId, id: ReplyId) => Promise<void>;
};
