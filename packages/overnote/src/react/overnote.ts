"use client";

import { useEffect } from "react";

/** Mounts the Overnote toolbar on the page. Renders nothing in the React tree. */
function Overnote(): null {
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    // Imported lazily: the widget touches the DOM as soon as it loads.
    import("../widget/mount")
      .then(({ mountOvernote }) => {
        if (!unmounted) dispose = mountOvernote();
      })
      .catch((error: unknown) => {
        console.error("[Overnote] Failed to load the toolbar:", error);
      });

    return () => {
      unmounted = true;
      dispose?.();
    };
  }, []);

  return null;
}

export default Overnote;
