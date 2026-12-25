import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";
import { commentsApi } from "../src/widget/lib/api/comments-api";

// Comments that never arrive.
vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn(() => new Promise(() => {})) },
}));

const maya = Author.cases.Reviewer.make({
  id: ReviewerId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11"),
  name: "Maya Rao",
});

let dispose = () => {};

const startCommenting = () => {
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <OvernoteToolbar
        author={maya}
        welcome={false}
        onWelcomeEnd={() => {}}
        onLogOut={async () => {}}
      />
    ),
    root,
  );
  root.querySelector<HTMLElement>('[aria-keyshortcuts="C"]')?.click();
  flush();
};

const press = (element: Element) => {
  element.dispatchEvent(
    new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }),
  );
  flush();
};

const hint = () => document.querySelector('[role="status"]')?.textContent;
const composer = () => document.querySelector('[aria-label="New comment"]');

afterEach(() => {
  dispose();
  document.body.innerHTML = "";
});

it("turns comment mode on while comments are still loading", () => {
  startCommenting();

  expect(
    document.documentElement.hasAttribute("data-overnote-commenting"),
  ).toBe(true);
});

it("says so when a click can't be pinned, until one can", () => {
  startCommenting();
  const unusable = document.body.appendChild(document.createElement("p"));
  unusable.id = "ba".repeat(1100);
  const usable = document.body.appendChild(document.createElement("h1"));

  press(unusable);
  expect(hint()).toContain("Can't comment here");
  expect(composer()).toBeNull();

  press(usable);
  expect(hint()).toContain("Click anywhere");
  expect(composer()).not.toBeNull();
});

it("still turns comment mode on after comments fail to load", async () => {
  vi.mocked(commentsApi.list).mockRejectedValueOnce(new Error("offline"));
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <OvernoteToolbar
        author={maya}
        welcome={false}
        onWelcomeEnd={() => {}}
        onLogOut={async () => {}}
      />
    ),
    root,
  );
  await vi.waitFor(() => expect(logged).toHaveBeenCalledOnce());

  root.querySelector<HTMLElement>('[aria-keyshortcuts="C"]')?.click();
  flush();

  expect(
    document.documentElement.hasAttribute("data-overnote-commenting"),
  ).toBe(true);
  logged.mockRestore();
});
