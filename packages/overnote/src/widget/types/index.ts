import type { JSX } from "@solidjs/web";
import type { CreateComment } from "../../domain/comment";

export type IconProps = JSX.SvgSVGAttributes<SVGSVGElement>;

export type ServerAnchor = CreateComment["anchor"];
