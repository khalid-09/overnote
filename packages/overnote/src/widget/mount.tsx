import OvernoteToolbar from "./components/overnote-toolbar";
import { render } from "@solidjs/web";
import { COMMENT_CURSOR_CSS } from "./comment-cursor";
import { PRESS_EVENTS } from "./lib/capture-page-clicks";
import { HOST_ID } from "./lib/utils";
import styles from "./styles.css?inline";

export type MountOptions = {
  projectId: string;
};

// The only styles Overnote adds outside its shadow root.
const PAGE_STYLES = `
  html[data-overnote-commenting],
  html[data-overnote-commenting] * {${COMMENT_CURSOR_CSS}  }
`;

export const mountOvernote = (options: MountOptions): (() => void) => {
  if (document.getElementById(HOST_ID)) {
    return () => {};
  }

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.dataset["projectId"] = options.projectId;

  // Presses on the widget stop here, so the page's own listeners don't act on them.
  for (const type of PRESS_EVENTS) {
    host.addEventListener(type, (event) => event.stopPropagation());
  }

  const shadow = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(styles);
  shadow.adoptedStyleSheets = [sheet];

  const pageStyle = document.createElement("style");
  pageStyle.dataset["overnote"] = "";
  pageStyle.textContent = PAGE_STYLES;

  document.head.append(pageStyle);
  document.body.append(host);
  const dispose = render(() => <OvernoteToolbar />, shadow);

  return () => {
    dispose();
    host.remove();
    pageStyle.remove();
  };
};
