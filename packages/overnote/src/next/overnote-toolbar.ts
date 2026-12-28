import { Overnote } from "overnote/react";
import { createElement, type ReactElement } from "react";
import type { Overnote as OvernoteInstance } from "../core/create-overnote";

export type OvernoteToolbarProps = {
  /** What `createOvernote` returned. */
  overnote: OvernoteInstance;
};

/**
 * Renders the Overnote toolbar. Only people who use it download its code. When
 * Overnote is off, it renders nothing.
 */
function OvernoteToolbar({
  overnote,
}: OvernoteToolbarProps): ReactElement | null {
  if (!overnote.enabled) return null;
  // In development the first admin has to see it without knowing the link.
  return createElement(Overnote, {
    always: process.env["NODE_ENV"] === "development",
  });
}

export default OvernoteToolbar;
