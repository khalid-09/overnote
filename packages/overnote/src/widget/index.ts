// Browser-only code. Must never import `effect` or anything server-side.

import styles from "@/widget/styles.css?inline";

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
  shadow.innerHTML = `<div class="fixed bottom-4 left-1/2 z-2147483647 -translate-x-1/2 rounded-full bg-[#111] px-3.5 py-2 font-sans text-[13px] leading-none font-medium text-white" part="bar">Overnote</div>`;

  document.body.append(host);

  return () => {
    host.remove();
  };
}
