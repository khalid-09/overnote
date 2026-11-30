"use client";

import { useEffect } from "react";
import { mountOvernote } from "@/widget/mount";

export type OvernoteProps = {
  projectId: string;
};

// The widget lives in its own shadow root on document.body, outside the
// React tree, so this component renders nothing itself.
//
// The widget is imported inside the effect, not at the top: its Solid code
// touches the DOM as soon as it loads, which would crash any server that
// imports this file, and pages also download it only when it mounts.
function Overnote({ projectId }: OvernoteProps): null {
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    import("@/widget/mount")
      .then(({ mountOvernote }) => {
        if (!unmounted) dispose = mountOvernote({ projectId });
      })
      .catch((error: unknown) => {
        console.error("[Overnote] Failed to load the toolbar:", error);
      });

    return () => {
      unmounted = true;
      dispose?.();
    };
  }, [projectId]);

  return null;
}

export default Overnote;
