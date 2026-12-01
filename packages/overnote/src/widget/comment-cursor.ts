// The page cursor while comment mode is on: a preview of the pin a comment
// drops, like Figma's and Vercel's. A teardrop in the accent blue with a
// white ring and a soft shadow, so it reads on any site. The
// sharp bottom-left corner is the hotspot: the comment lands exactly there.

// Matches --color-accent in styles.css. Kept here because cursor images
// live outside the shadow root and can't read the widget's CSS variables.
const ACCENT = "#2563eb";

const pin = (size: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity="0.3"/></filter></defs><path d="M4 28V16A12 12 0 1 1 16 28Z" fill="${ACCENT}" stroke="#fff" stroke-width="2" stroke-linejoin="round" filter="url(#s)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

// The pin's sharp corner at (4, 28) in the 32px image.
const HOTSPOT = "4 28";

// Browsers without image-set() for cursors use the first line; high-DPI
// screens get the sharper 2x image from the second. Crosshair if custom
// cursors are unsupported entirely.
export const COMMENT_CURSOR_CSS = `
    cursor: ${pin(32)} ${HOTSPOT}, crosshair !important;
    cursor: image-set(${pin(32)} 1x, ${pin(64)} 2x) ${HOTSPOT}, crosshair !important;
`;
