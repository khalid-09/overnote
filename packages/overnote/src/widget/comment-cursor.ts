import { COMMENT_PIN_PATH } from "./lib/comment-pin";

// The page cursor while comment mode is on: the comment pin, filled with the
// toolbar's near-black, with a white ring and a soft shadow so it reads on
// light and dark sites alike.

// The view box crops the 24px pin box to its 18px shape plus 2px of room for
// the ring and shadow, so the pin fills most of the cursor image.
const VIEW_BOX = "1 1 22 22";
const SIZE = 28;

const pin = (size: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${VIEW_BOX}"><defs><filter id="s" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0.6" stdDeviation="0.7" flood-color="#000" flood-opacity="0.35"/></filter></defs><path d="${COMMENT_PIN_PATH}" fill="#0a0a0a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" filter="url(#s)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// The sharp corner, (3, 3) in the pin box: 2 units in from the view box
// edge, scaled by 28 / 22, rounded to whole pixels.
const HOTSPOT = "3 3";

// Browsers without image-set() for cursors use the first line; high-DPI
// screens get the sharper 2x image from the second. Crosshair if custom
// cursors are unsupported entirely.
export const COMMENT_CURSOR_CSS = `
    cursor: ${pin(SIZE)} ${HOTSPOT}, crosshair !important;
    cursor: image-set(${pin(SIZE)} 1x, ${pin(SIZE * 2)} 2x) ${HOTSPOT}, crosshair !important;
`;
