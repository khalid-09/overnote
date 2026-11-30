import { Overnote } from "overnote/react";
import { createElement, type ReactElement } from "react";
import type { Overnote as OvernoteInstance } from "../core/create-overnote";

export type OvernoteToolbarProps = {
  overnote: OvernoteInstance;
};

// A server component. When Overnote is off it renders nothing, so the client
// component is never referenced and visitors download none of its code. Only
// projectId crosses to the browser; the rest of the instance stays on the
// server.
function OvernoteToolbar({
  overnote,
}: OvernoteToolbarProps): ReactElement | null {
  if (!overnote.enabled) return null;
  return createElement(Overnote, { projectId: overnote.projectId });
}

export default OvernoteToolbar;
