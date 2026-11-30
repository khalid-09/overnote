"use client";

import { useEffect } from "react";
import { mountOvernote } from "@/widget/mount";

export type OvernoteProps = {
  projectId: string;
};

// The widget lives in its own shadow root on document.body, outside the
// React tree, so this component renders nothing itself.
function Overnote({ projectId }: OvernoteProps): null {
  useEffect(() => mountOvernote({ projectId }), [projectId]);

  return null;
}

export default Overnote;
