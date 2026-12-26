import { render } from "@solidjs/web";
import { DateTime, Schema } from "effect";
import { flush } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { Author } from "../src/domain/author";
import {
  CommentId,
  type Comment,
  type CommentAuthor,
} from "../src/domain/comment";
import { UserId } from "../src/domain/person";
import { ReviewerId } from "../src/domain/reviewer";
import OvernoteToolbar from "../src/widget/components/overnote-toolbar";
import { commentsApi } from "../src/widget/lib/api/comments-api";
import { avatarColor } from "../src/widget/lib/author";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: { list: vi.fn() },
}));

const maya = Author.cases.Reviewer.make({
  id: ReviewerId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b11"),
  name: "Maya Rao",
});
const jon = Author.cases.User.make({
  id: UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b12"),
  name: "Jon Bell",
  role: "member",
});
const admin = Author.cases.User.make({
  id: UserId.make("0b8f5c9e-1d8a-4f0e-9a57-3a1f0c6f2b13"),
  name: "Ada Admin",
  role: "admin",
});

const byMaya = { id: maya.id, name: maya.name };

const commentBy = (author: CommentAuthor | null): Comment => ({
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path: "/",
  body: "Bigger, please",
  anchor: { selector: "#title", text: "", x: 0.5, y: 0.5 },
  author,
  createdAt: DateTime.makeUnsafe(0),
  editedAt: null,
  resolvedAt: null,
  replies: [],
});

let dispose = () => {};

const byLabel = (label: string) =>
  document.querySelector<HTMLElement>(`[aria-label="${label}"]`);

const card = () => byLabel("Comment");

const openComment = async (you: Author, author: CommentAuthor | null) => {
  vi.mocked(commentsApi.list).mockResolvedValue([commentBy(author)]);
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

  const pin = `Comment by ${author?.name ?? "Unknown"}: Bigger, please`;
  await vi.waitFor(() => expect(byLabel(pin)).not.toBeNull());
  byLabel(pin)?.click();
  flush();
  await vi.waitFor(() => expect(card()).not.toBeNull());
};

const menuItems = async () => {
  byLabel("More options")?.click();
  flush();
  await vi.waitFor(() => expect(byLabel("Comment options")).not.toBeNull());
  return [
    ...document.querySelectorAll(
      '[aria-label="Comment options"] [role="menuitem"]',
    ),
  ].map((item) => item.textContent?.trim());
};

const choose = (label: string) => {
  [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    .find((item) => item.textContent?.trim() === label)
    ?.click();
  flush();
};

const textOf = (element: Element | null, attribute: string) =>
  document.getElementById(element?.getAttribute(attribute) ?? "")?.textContent;

afterEach(() => {
  dispose();
  vi.resetAllMocks();
  document.body.innerHTML = "";
});

it("shows who wrote a comment", async () => {
  await openComment(jon, byMaya);

  expect(card()?.textContent).toContain("MR");
  expect(card()?.textContent).toContain("Maya Rao");
});

it("shows Unknown on a comment from before login", async () => {
  await openComment(admin, null);

  expect(card()?.textContent).toContain("Unknown");
  expect(await menuItems()).toEqual(["Delete"]);
});

it("lets the writer edit and delete", async () => {
  await openComment(maya, byMaya);

  expect(await menuItems()).toEqual(["Edit", "Delete"]);
});

it("lets an admin only delete someone else's comment", async () => {
  await openComment(admin, byMaya);

  expect(await menuItems()).toEqual(["Delete"]);
});

it("names the card after the delete question while it asks", async () => {
  await openComment(maya, byMaya);
  const opened = card();
  await menuItems();
  choose("Delete");

  await vi.waitFor(() =>
    expect(textOf(opened, "aria-labelledby")).toBe("Delete this comment?"),
  );
  expect(textOf(opened, "aria-describedby")).toBe("This can't be undone.");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toBe("Cancel"),
  );

  document.activeElement?.dispatchEvent(
    new MouseEvent("click", { bubbles: true }),
  );
  flush();
  await vi.waitFor(() =>
    expect(opened?.hasAttribute("aria-labelledby")).toBe(false),
  );
  expect(document.activeElement).toBe(opened);
});

it("starts editing at the end of the text", async () => {
  await openComment(maya, byMaya);
  await menuItems();
  choose("Edit");

  await vi.waitFor(() =>
    expect(document.activeElement).toBe(byLabel("Edit comment")),
  );
  expect(document.activeElement).toHaveProperty(
    "selectionStart",
    "Bigger, please".length,
  );
});

it("gives nobody else a menu", async () => {
  await openComment(jon, byMaya);

  expect(byLabel("More options")).toBeNull();
});

it("keeps a person's colour, and gives none without an id", () => {
  expect(avatarColor(maya.id)).toBe(avatarColor(maya.id));
  expect(avatarColor(maya.id)).not.toBe(avatarColor(jon.id));
  expect(avatarColor(undefined)).toBeUndefined();
});
