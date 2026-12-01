export type Point = { x: number; y: number };

// Where on an element a comment points, as fractions of its box, so the pin
// keeps its spot when the element moves or resizes.
export type Anchor = { element: Element; x: number; y: number };

export const anchorAt = (event: MouseEvent): Anchor | undefined => {
  // composedPath reaches inside open shadow roots, where target stops at the host.
  const [element] = event.composedPath();
  if (!(element instanceof Element)) return undefined;
  const box = element.getBoundingClientRect();
  return {
    element,
    x: box.width ? (event.clientX - box.left) / box.width : 0,
    y: box.height ? (event.clientY - box.top) / box.height : 0,
  };
};

export const anchorPoint = ({ element, x, y }: Anchor): Point | undefined => {
  if (!element.isConnected || !element.checkVisibility()) return undefined;
  const box = element.getBoundingClientRect();
  return { x: box.left + x * box.width, y: box.top + y * box.height };
};
