import OvernoteToolbar from "./components/overnote-toolbar";
import { render } from "@solidjs/web";
import styles from "./styles.css?inline";

export type MountOptions = {
  projectId: string;
};

const HOST_ID = "overnote-root";

export function mountOvernote(options: MountOptions): () => void {
  if (document.getElementById(HOST_ID)) {
    return () => {};
  }

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.dataset["projectId"] = options.projectId;

  // Shadow DOM keeps the host site's CSS out of the toolbar, and ours out of theirs.
  const shadow = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(styles);
  shadow.adoptedStyleSheets = [sheet];

  document.body.append(host);
  const dispose = render(() => <OvernoteToolbar />, shadow);

  return () => {
    dispose();
    host.remove();
  };
}
