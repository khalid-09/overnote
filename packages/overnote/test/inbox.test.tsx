import { render } from "@solidjs/web";
import { DateTime, Schema } from "effect";
import { flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CommentId, type Comment } from "../src/domain/comment";
import { Author } from "../src/domain/author";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";
import { commentsApi } from "../src/widget/lib/api/comments-api";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn(), remove: vi.fn() },
}));

const api = vi.mocked(commentsApi);

const comment = (body: string, minute: number, text: string): Comment => ({
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path: "/",
  body,
  anchor: { selector: "#gone", text, x: 0.5, y: 0.5 },
  author: null,
  createdAt: DateTime.makeUnsafe(minute * 60_000),
  editedAt: null,
  resolvedAt: null,
  replies: [],
});

const older = comment("Shorter, please", 0, "");
const newer = comment("Say what happens next", 1, "Start Free Trial");
const done: Comment = { ...newer, resolvedAt: DateTime.makeUnsafe(120_000) };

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

const byLabel = (label: string) =>
  document.querySelector<HTMLElement>(`[aria-label="${label}"]`);

const rows = () => [
  ...document.querySelectorAll<HTMLElement>('[role="tabpanel"] li button'),
];

const tab = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find((element) =>
    element.textContent.startsWith(name),
  );

const press = async (label: string) => {
  await vi.waitFor(() => expect(byLabel(label)).not.toBeNull());
  byLabel(label)?.click();
  flush();
};

beforeEach(() => {
  api.list.mockResolvedValue([older, newer]);
});

afterEach(() => {
  dispose();
  vi.resetAllMocks();
  document.body.innerHTML = "";
});

it("counts only open comments", async () => {
  api.list.mockResolvedValue([older, done]);
  startCommenting();
  await vi.waitFor(() =>
    expect(byLabel("Inbox, 1 open comment")).not.toBeNull(),
  );

  dispose();
  api.list.mockResolvedValue([done]);
  startCommenting();
  await vi.waitFor(() => expect(byLabel("Inbox")).not.toBeNull());
});

it("lists open comments, newest first, with where unpinned ones were", async () => {
  startCommenting();
  await press("Inbox, 2 open comments");

  await vi.waitFor(() => expect(rows()).toHaveLength(2));
  expect(rows()[0]?.textContent).toContain("Say what happens next");
  expect(rows()[0]?.textContent).toContain("Was on “Start Free Trial”");
  expect(rows()[1]?.textContent).toContain("Shorter, please");
  expect(rows()[1]?.textContent).not.toContain("Was on");
});

it("doesn't say where a pinned comment was", async () => {
  document.body.innerHTML = '<p id="gone">Start Free Trial</p>';
  api.list.mockResolvedValue([newer]);
  startCommenting();
  await press("Inbox, 1 open comment");

  await vi.waitFor(() => expect(rows()).toHaveLength(1));
  expect(rows()[0]?.textContent).not.toContain("Was on");
});

it("opens one from the list, steps to the next, and goes back", async () => {
  startCommenting();
  await press("Inbox, 2 open comments");
  await vi.waitFor(() => expect(rows()).toHaveLength(2));
  rows()[0]?.click();
  flush();

  await vi.waitFor(() =>
    expect(byLabel("Comment")?.textContent).toContain("Say what happens next"),
  );
  expect(byLabel("Comment")?.textContent).toContain("1 of 2");

  await press("Next comment");
  expect(byLabel("Comment")?.textContent).toContain("Shorter, please");

  await press("All comments");
  await vi.waitFor(() => expect(rows()).toHaveLength(2));
  expect(rows()[1]?.hasAttribute("data-current")).toBe(true);
});

it("keeps resolved comments in their own tab", async () => {
  api.list.mockResolvedValue([older, done]);
  startCommenting();
  await press("Inbox, 1 open comment");
  await vi.waitFor(() => expect(rows()).toHaveLength(1));

  tab("Resolved")?.click();
  flush();
  await vi.waitFor(() =>
    expect(rows()[0]?.textContent).toContain("Say what happens next"),
  );
  expect(rows()).toHaveLength(1);
  expect(rows()[0]?.textContent).toContain("Resolved ");
});

it("says so when a tab is empty", async () => {
  api.list.mockResolvedValue([]);
  startCommenting();
  await press("Inbox");
  await vi.waitFor(() =>
    expect(document.body.textContent).toContain("No open comments"),
  );

  tab("Resolved")?.click();
  flush();
  await vi.waitFor(() =>
    expect(document.body.textContent).toContain("Nothing resolved yet"),
  );
});
