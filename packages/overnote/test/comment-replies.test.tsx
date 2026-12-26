import { render } from "@solidjs/web";
import { DateTime, Schema } from "effect";
import { flush } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import {
  CommentId,
  ReplyId,
  type Comment,
  type CommentAuthor,
  type Reply,
} from "../src/domain/comment";
import { UserId } from "../src/domain/person";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";
import { commentsApi } from "../src/widget/lib/api/comments-api";
import { repliesApi } from "../src/widget/lib/api/replies-api";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn() },
}));
vi.mock("../src/widget/lib/api/replies-api", () => ({
  repliesApi: { add: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const maya = Author.cases.Reviewer.make({
  id: ReviewerId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11"),
  name: "Maya Rao",
});
const admin = Author.cases.User.make({
  id: UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b13"),
  name: "Ada Admin",
  role: "admin",
});

const replyBy = (author: CommentAuthor, body: string): Reply => ({
  id: Schema.decodeUnknownSync(ReplyId)(crypto.randomUUID()),
  body,
  author: { id: author.id, name: author.name },
  createdAt: DateTime.makeUnsafe(0),
  editedAt: null,
});

const commentWith = (
  replies: Reply[],
  author: CommentAuthor | null = null,
): Comment => ({
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path: "/",
  body: "Bigger, please",
  anchor: { selector: "#title", text: "", x: 0.5, y: 0.5 },
  author: author && { id: author.id, name: author.name },
  createdAt: DateTime.makeUnsafe(0),
  editedAt: null,
  resolvedAt: null,
  replies,
});

const copy = (comment: Comment): Comment => ({
  ...comment,
  replies: comment.replies.map((reply) => Object.assign({}, reply)),
});

let dispose = () => {};

const byLabel = (label: string) =>
  document.querySelector<HTMLElement>(`[aria-label="${label}"]`);

const field = (label: string) =>
  document.querySelector<HTMLTextAreaElement>(
    `textarea[aria-label="${label}"]`,
  );

const rows = () => [
  ...document.querySelectorAll<HTMLElement>('[aria-label="Replies"] li'),
];

const menus = () => rows().map((row) => row.querySelector("button") !== null);

const type = (label: string, text: string) => {
  const target = field(label);
  if (!target) throw new Error(`No field named ${label}`);
  target.value = text;
  target.dispatchEvent(new InputEvent("input", { bubbles: true }));
  flush();
};

const openComment = async (you: Author, comment: Comment, pin: string) => {
  // A new copy each time, as the server's answers are.
  vi.mocked(commentsApi.list).mockImplementation(async () => [copy(comment)]);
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
  await vi.waitFor(() => expect(byLabel(pin)).not.toBeNull());
  byLabel(pin)?.click();
  flush();
  await vi.waitFor(() => expect(field("Reply")).not.toBeNull());
};

const pick = async (from: HTMLElement | null | undefined, label: string) => {
  from?.querySelector<HTMLElement>('[aria-label="More options"]')?.click();
  flush();
  await vi.waitFor(() =>
    expect(document.querySelector('[role="menuitem"]')).not.toBeNull(),
  );
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    .find((item) => item.textContent?.trim() === label)
    ?.click();
  flush();
};

afterEach(() => {
  dispose();
  vi.resetAllMocks();
  document.body.innerHTML = "";
});

it("sends a reply, then is ready for another", async () => {
  const comment = commentWith([]);
  await openComment(maya, comment, "Comment by Unknown: Bigger, please");
  expect(byLabel("Replies")).toBeNull();
  const sent = replyBy(maya, "On it");
  vi.mocked(repliesApi.add).mockResolvedValue(sent);
  vi.mocked(commentsApi.list).mockRejectedValue(new Error("offline"));
  const logged = vi.spyOn(console, "warn").mockImplementation(() => {});

  type("Reply", "  On it ");
  byLabel("Send reply")?.click();

  await vi.waitFor(() => expect(rows()).toHaveLength(1));
  expect(repliesApi.add).toHaveBeenCalledWith({
    commentId: comment.id,
    body: "On it",
  });
  expect(rows()[0]?.textContent).toContain("Maya Rao");
  await vi.waitFor(() => expect(field("Reply")?.value).toBe(""));
  expect(document.activeElement).toBe(field("Reply"));
  expect(byLabel("Comment by Unknown: Bigger, please, 1 reply")).not.toBeNull();
  logged.mockRestore();
});

it("gives a reply's menu to its writer and to admins", async () => {
  const comment = commentWith([
    replyBy(maya, "Mine"),
    replyBy(admin, "Not mine"),
  ]);
  const pin = "Comment by Unknown: Bigger, please, 2 replies";

  await openComment(maya, comment, pin);
  expect(menus()).toEqual([true, false]);

  dispose();
  await openComment(admin, comment, pin);
  expect(menus()).toEqual([true, true]);
});

it.each(["Reply", "Edit reply", "Edit comment"])(
  "keeps what is typed in %s when the comments reload",
  async (label) => {
    const comment = commentWith([replyBy(maya, "Mine")], maya);
    const pin = "Comment by Maya Rao: Bigger, please, 1 reply";
    await openComment(maya, comment, pin);
    if (label === "Edit reply") await pick(rows()[0], "Edit");
    if (label === "Edit comment") await pick(byLabel("Comment"), "Edit");
    await vi.waitFor(() => expect(field(label)).not.toBeNull());
    const typing = field(label);
    type(label, "Half a thought");

    const calls = vi.mocked(commentsApi.list).mock.calls.length;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() =>
      expect(commentsApi.list).toHaveBeenCalledTimes(calls + 1),
    );
    await new Promise((resolve) => setTimeout(resolve, 20));
    flush();

    expect(field(label)).toBe(typing);
    expect(typing?.value).toBe("Half a thought");
  },
);
