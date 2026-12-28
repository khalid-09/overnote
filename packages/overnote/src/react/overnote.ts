"use client";

import { useEffect } from "react";
import { whenNeeded } from "./when-needed";

export type OvernoteProps = {
  /**
   * Load the toolbar for everyone. Otherwise only browsers that have used
   * Overnote before, or that open an Overnote link, download it.
   */
  always?: boolean;
};

/** Mounts the Overnote toolbar on the page. Renders nothing in the React tree. */
function Overnote({ always = false }: OvernoteProps): null {
  useEffect(() => {
    let dispose: (() => void) | undefined;
    let unmounted = false;

    // Imported lazily: the widget touches the DOM as soon as it loads.
    const load = () => {
      import("../widget/mount")
        .then(({ mountOvernote }) => {
          if (!unmounted) dispose = mountOvernote();
        })
        .catch((error: unknown) => {
          console.error("[Overnote] Failed to load the toolbar:", error);
        });
    };
    const stop = always ? load() : whenNeeded(load);

    return () => {
      unmounted = true;
      stop?.();
      dispose?.();
    };
  }, [always]);

  return null;
}

export default Overnote;
