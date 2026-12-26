import { Overnote } from "overnote/react";
import { createElement, type ReactElement } from "react";
import type { Overnote as OvernoteInstance } from "../core/create-overnote";

export type OvernoteToolbarProps = {
  /** What `createOvernote` returned. */
  overnote: OvernoteInstance;
};

/**
 * Renders the Overnote toolbar. When Overnote is off it renders nothing,
 * so visitors download none of its code.
 */
function OvernoteToolbar({
  overnote,
}: OvernoteToolbarProps): ReactElement | null {
  if (!overnote.enabled) return null;
  return createElement(Overnote);
}

export default OvernoteToolbar;
