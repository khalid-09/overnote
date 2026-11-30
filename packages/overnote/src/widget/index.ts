// Browser-only code. Must never import `effect` or anything server-side.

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
  shadow.innerHTML = `
    <style>
      .bar {
        position: fixed;
        bottom: 16px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 2147483647;
        padding: 8px 14px;
        border-radius: 999px;
        background: #111;
        color: #fff;
        font: 500 13px/1 system-ui, sans-serif;
      }
    </style>
    <div class="bar" part="bar">Overnote</div>
  `;

  document.body.append(host);

  return () => {
    host.remove();
  };
}
