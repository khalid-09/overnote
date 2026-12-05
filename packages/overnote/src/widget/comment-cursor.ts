import {
  COMMENT_PIN_PATH,
  PIN_SIZE,
  PIN_TIP,
  PIN_VIEW_BOX,
} from "./lib/comment";

const pin = (size: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${PIN_VIEW_BOX}"><defs><filter id="s" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0.6" stdDeviation="0.7" flood-color="#000" flood-opacity="0.35"/></filter></defs><path d="${COMMENT_PIN_PATH}" fill="#0a0a0a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" filter="url(#s)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const HOTSPOT = `${PIN_TIP} ${PIN_TIP}`;

// The first line is the fallback for browsers without image-set() cursors.
export const COMMENT_CURSOR_CSS = `
  cursor: ${pin(PIN_SIZE)} ${HOTSPOT}, crosshair !important;
  cursor: image-set(${pin(PIN_SIZE)} 1x, ${pin(PIN_SIZE * 2)} 2x) ${HOTSPOT}, crosshair !important;
`;
