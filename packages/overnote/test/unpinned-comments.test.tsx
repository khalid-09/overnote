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

const count = () => document.querySelector('[aria-label*="unpinned comment"]');

const rows = () =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].map(
    (row) => row.textContent,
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

it("shows no count when every comment has its pin", async () => {
  document.body.innerHTML = '<p id="gone">Start Free Trial</p>';
  api.list.mockResolvedValue([newer]);
  startCommenting();

  await vi.waitFor(() =>
    expect(byLabel(`Comment by Unknown: ${newer.body}`)).not.toBeNull(),
  );
  expect(count()).toBeNull();
});

it("lists unpinned comments, newest first, with where they were", async () => {
  startCommenting();
  await press("2 unpinned comments");

  await vi.waitFor(() => expect(rows()).toHaveLength(2));
  expect(rows()[0]).toContain("Say what happens next");
  expect(rows()[0]).toContain("Was on “Start Free Trial”");
  expect(rows()[1]).toContain("Shorter, please");
  expect(rows()[1]).not.toContain("Was on");
});

it("opens one from the list, and steps to the next", async () => {
  startCommenting();
  await press("2 unpinned comments");
  await vi.waitFor(() => expect(rows()).toHaveLength(2));
  document.querySelector<HTMLElement>('[role="menuitem"]')?.click();
  flush();

  await vi.waitFor(() =>
    expect(byLabel("Comment")?.textContent).toContain("Say what happens next"),
  );
  expect(byLabel("Comment")?.textContent).toContain("1 of 2");

  await press("Next comment");
  expect(byLabel("Comment")?.textContent).toContain("Shorter, please");
});
