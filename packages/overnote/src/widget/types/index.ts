import type { JSX } from "@solidjs/web";
import type {
  Comment as ServerComment,
  CreateComment,
} from "../../domain/comment";

export type IconProps = JSX.SvgSVGAttributes<SVGSVGElement>;

export type ServerAnchor = CreateComment["anchor"];

export type Anchor = { element: Element; x: number; y: number };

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
