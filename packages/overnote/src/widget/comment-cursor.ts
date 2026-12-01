import { COMMENT_PIN_PATH } from "./lib/utils";

// Crops the pin's 24px box to the pin plus room for its ring and shadow.
const VIEW_BOX = "1 1 22 22";
const SIZE = 28;

const pin = (size: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${VIEW_BOX}"><defs><filter id="s" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0.6" stdDeviation="0.7" flood-color="#000" flood-opacity="0.35"/></filter></defs><path d="${COMMENT_PIN_PATH}" fill="#0a0a0a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" filter="url(#s)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// The pin's sharp corner.
const HOTSPOT = "3 3";

// The first line is the fallback for browsers without image-set() cursors.
export const COMMENT_CURSOR_CSS = `
    cursor: ${pin(SIZE)} ${HOTSPOT}, crosshair !important;
    cursor: image-set(${pin(SIZE)} 1x, ${pin(SIZE * 2)} 2x) ${HOTSPOT}, crosshair !important;
`;
