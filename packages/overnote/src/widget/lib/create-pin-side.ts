import { createSignal, onSettled } from "solid-js";

// A 340px card, its gap and the window's padding on both sides of a pin, plus
// the page's scrollbar. Any narrower and some pins have no room beside them.
const NARROW = "(width < 760px)";

/**
 * Where a card opens from its pin. UI SDK slides a card along the side it opens
 * on, so only one above or below can move sideways to stay on screen.
 */
export const createPinSide = (): (() => "right" | "bottom") => {
  const query = matchMedia(NARROW);
  const [narrow, setNarrow] = createSignal(query.matches);

  onSettled(() => {
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });

  return () => (narrow() ? "bottom" : "right");
};
