// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { fromServerAnchor, toServerAnchor } from "../src/widget/lib/anchor";
import { anchorAt } from "../src/widget/lib/comment";

const find = (selector: string) => {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
};

const anchorOn = (element: Element, x = 0.5, y = 0.5) => {
  const anchor = toServerAnchor({ element, x, y });
  if (!anchor) throw new Error("No selector for the element");
  return anchor;
};

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("anchorAt", () => {
  it("anchors a click inside nested shadow roots to the outer host", () => {
    document.body.innerHTML = "<x-card></x-card><button>Other</button>";
    const outer = find("x-card").attachShadow({ mode: "open" });
    const inner = outer
      .appendChild(document.createElement("x-actions"))
      .attachShadow({ mode: "open" });
    const button = inner.appendChild(document.createElement("button"));

    let element: Element | undefined;
    button.addEventListener("click", (event) => {
      element = anchorAt(event)?.element;
    });
    button.click();

    expect(element).toBe(find("x-card"));
  });
});

describe("toServerAnchor", () => {
  it("leaves styles and scripts out of the text", () => {
    document.body.innerHTML = `<main>
      <style>main { margin: 0 }</style>
      <p>Visible</p>
      <script type="application/json">{ "hidden": true }</script>
    </main>`;

    expect(anchorOn(find("main")).text).toBe("Visible");
  });

  it.each(["html", "body"])("stores no text for %s", (selector) => {
    document.body.innerHTML = "<p>Visible</p>";

    expect(anchorOn(find(selector)).text).toBe("");
  });

  it("keeps a point outside the element's box", () => {
    expect(anchorOn(find("html"), -0.2, 2.9)).toMatchObject({
      x: -0.2,
      y: 2.9,
    });
  });
});

describe("fromServerAnchor", () => {
  it("finds an element again after a style inside it changes", () => {
    document.body.innerHTML = "<main><style>p {}</style><p>Visible</p></main>";
    const anchor = anchorOn(find("main"));

    find("style").textContent = "p { color: red }";

    expect(fromServerAnchor(anchor)?.element).toBe(find("main"));
  });

  it("finds the page even when its saved text no longer matches", () => {
    document.body.innerHTML = "<p>Visible</p>";
    const saved = { selector: "html", text: ".old {}", x: 0.5, y: 2 };

    expect(fromServerAnchor(saved)?.element).toBe(document.documentElement);
  });
});
