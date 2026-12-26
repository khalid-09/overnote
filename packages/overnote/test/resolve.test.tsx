import { render } from "@solidjs/web";
import { DateTime, Schema } from "effect";
import { flush } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import { CommentId, ReplyId, type Comment } from "../src/domain/comment";
import { UserId } from "../src/domain/person";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";
import { commentsApi } from "../src/widget/lib/api/comments-api";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn(), resolve: vi.fn(), reopen: vi.fn() },
}));

const maya = Author.cases.Reviewer.make({
  id: ReviewerId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11"),
  name: "Maya Rao",
});
const kim = Author.cases.Reviewer.make({
  id: ReviewerId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b14"),
  name: "Kim Park",
});
const admin = Author.cases.User.make({
  id: UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b13"),
  name: "Ada Admin",
  role: "admin",
});
const jon = Author.cases.User.make({
  id: UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b12"),
  name: "Jon Bell",
  role: "member",
});

const now = DateTime.makeUnsafe(0);

const comment: Comment = {
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path: "/",
  body: "Bigger, please",
  anchor: { selector: "#title", text: "", x: 0.5, y: 0.5 },
  author: { id: maya.id, name: maya.name },
  createdAt: now,
  editedAt: null,
  resolvedAt: null,
  replies: [
    {
      id: Schema.decodeUnknownSync(ReplyId)(crypto.randomUUID()),
      body: "On it",
      author: { id: jon.id, name: jon.name },
      createdAt: now,
      editedAt: null,
    },
  ],
};
const resolved: Comment = { ...comment, resolvedAt: now };

const PIN = "Comment by Maya Rao: Bigger, please, 1 reply";

let dispose = () => {};

const byLabel = (label: string) =>
  document.querySelector<HTMLElement>(`[aria-label="${label}"]`);

const card = () => byLabel("Comment");

const menus = () => document.querySelectorAll('[aria-label="More options"]');

const replyBoxHidden = () => byLabel("Reply")?.closest("div.hidden") !== null;

const startCommenting = (you: Author, saved: Comment) => {
  vi.mocked(commentsApi.list).mockResolvedValueOnce([saved]);
  // Later reloads fail, so what's shown is each change's own answer.
  vi.mocked(commentsApi.list).mockRejectedValue(new Error("offline"));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  document.body.innerHTML = '<h1 id="title"></h1>';
  const root = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <OvernoteToolbar
        author={you}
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

const press = async (find: () => HTMLElement | null | undefined) => {
  await vi.waitFor(() => expect(find()).toBeTruthy());
  find()?.click();
  flush();
};

const openComment = async (you: Author, saved: Comment) => {
  startCommenting(you, saved);
  await press(() => byLabel(PIN));
  await vi.waitFor(() => expect(card()).not.toBeNull());
};

const openResolved = async (you: Author) => {
  startCommenting(you, resolved);
  await press(() => byLabel("Inbox"));
  await press(() =>
    [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find((tab) =>
      tab.textContent.startsWith("Resolved"),
    ),
  );
  await press(() =>
    document.querySelector<HTMLElement>('[role="tabpanel"] li button'),
  );
  await vi.waitFor(() => expect(card()).not.toBeNull());
};

afterEach(() => {
  dispose();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  document.body.innerHTML = "";
});

it("resolves a comment and reopens it", async () => {
  vi.mocked(commentsApi.resolve).mockResolvedValue(resolved);
  vi.mocked(commentsApi.reopen).mockResolvedValue(comment);
  await openComment(jon, comment);
  expect(replyBoxHidden()).toBe(false);
  const button = byLabel("Resolve thread");
  button?.focus();

  button?.click();
  await vi.waitFor(() => expect(byLabel(`${PIN}, resolved`)).not.toBeNull());
  expect(commentsApi.resolve).toHaveBeenCalledWith(comment.id);
  expect(card()?.textContent).toContain("Resolved");
  expect(card()?.textContent).toContain("On it");
  expect(replyBoxHidden()).toBe(true);
  expect(document.activeElement).toBe(byLabel("Reopen thread"));

  await vi.waitFor(() => {
    byLabel("Reopen thread")?.click();
    expect(commentsApi.reopen).toHaveBeenCalledWith(comment.id);
  });
  await vi.waitFor(() => expect(byLabel(PIN)).not.toBeNull());
  expect(card()?.textContent).not.toContain("Resolved");
  expect(replyBoxHidden()).toBe(false);
});

it("lets a client reopen their own comment, but not someone else's", async () => {
  await openResolved(maya);
  expect(byLabel("Reopen thread")).not.toBeNull();

  dispose();
  await openResolved(kim);
  expect(card()?.textContent).toContain("Resolved");
  expect(byLabel("Reopen thread")).toBeNull();
});

it("shows a resolved comment's pin only while its card is open", async () => {
  await openResolved(jon);
  expect(byLabel(`${PIN}, resolved`)).not.toBeNull();

  byLabel(`${PIN}, resolved`)?.click();
  flush();
  await vi.waitFor(() => expect(byLabel(`${PIN}, resolved`)).toBeNull());
  expect(byLabel(PIN)).toBeNull();
});

it("has no menus while a comment is resolved", async () => {
  await openComment(admin, comment);
  expect(menus()).toHaveLength(2);

  dispose();
  await openResolved(admin);
  expect(menus()).toHaveLength(0);
});

it("says so when resolving fails, and stays open", async () => {
  vi.mocked(commentsApi.resolve).mockRejectedValue(new Error("offline"));
  vi.spyOn(console, "error").mockImplementation(() => {});
  await openComment(jon, comment);

  byLabel("Resolve thread")?.click();

  await vi.waitFor(() =>
    expect(card()?.textContent).toContain("Couldn't save"),
  );
  expect(byLabel("Resolve thread")).not.toBeNull();
});
