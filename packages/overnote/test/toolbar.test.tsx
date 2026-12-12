import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { expect, it, vi } from "vitest";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";

// Comments that never arrive.
vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: () => new Promise(() => {}) },
}));

it("turns comment mode on while comments are still loading", () => {
  const root = document.body.appendChild(document.createElement("div"));
  const dispose = render(() => <OvernoteToolbar />, root);

  root.querySelector<HTMLElement>('[aria-keyshortcuts="C"]')?.click();
  flush();

  expect(
    document.documentElement.hasAttribute("data-overnote-commenting"),
  ).toBe(true);
  dispose();
});
