import type { JSX } from "@solidjs/web";
import type { CreateComment } from "../../domain/comment";

export type IconProps = JSX.SvgSVGAttributes<SVGSVGElement>;

/** Where a comment points, in the shape the server stores. */
export type ServerAnchor = CreateComment["anchor"];
