"use client";

import { useEffect } from "react";

export type OvernoteProps = {
  projectId: string;
};

/** Mounts the Overnote toolbar on the page. Renders nothing in the React tree. */
function Overnote({ projectId }: OvernoteProps): null {
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    // Imported lazily: the widget touches the DOM as soon as it loads.
    import("../widget/mount")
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
