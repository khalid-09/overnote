import type { JSX } from "@solidjs/web";
import type {
  Comment as ServerComment,
  CreateComment,
} from "../../domain/comment";

export type IconProps = JSX.SvgSVGAttributes<SVGSVGElement>;

export type ServerAnchor = CreateComment["anchor"];

export type Anchor = { element: Element; x: number; y: number };

/** A saved comment, with its anchor resolved to the element on this page. */
export type Comment = Omit<ServerComment, "anchor"> & { anchor: Anchor };
