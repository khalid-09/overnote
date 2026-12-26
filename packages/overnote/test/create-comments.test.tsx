import { DateTime, Schema } from "effect";
import { createRoot, flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  CommentId,
  ReplyId,
  type Comment,
  type Reply,
} from "../src/domain/comment";
import { commentsApi } from "../src/widget/lib/api/comments-api";
import { repliesApi } from "../src/widget/lib/api/replies-api";
import { createComments } from "../src/widget/lib/create-comments";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: {
    list: vi.fn(),
    add: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock("../src/widget/lib/api/replies-api", () => ({
  repliesApi: { add: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

const api = vi.mocked(commentsApi);
const repliesMock = vi.mocked(repliesApi);
const anchor = { selector: "h1", text: "", x: 0.5, y: 0.5 };

const comment = (body: string, path = "/"): Comment => ({
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path,
  body,
  anchor,
  author: null,
  createdAt: DateTime.makeUnsafe(0),
  editedAt: null,
  resolvedAt: null,
  replies: [],
});

const reply = (body: string): Reply => ({
  id: Schema.decodeUnknownSync(ReplyId)(crypto.randomUUID()),
  body,
  author: null,
  createdAt: DateTime.makeUnsafe(0),
  editedAt: null,
});

const goOffline = () => api.list.mockRejectedValue(new Error("offline"));

let dispose = () => {};

const start = async () => {
  const comments = createRoot((stop) => {
    dispose = stop;
    return createComments();
  });
  flush();
  await vi.waitFor(() => expect(api.list).toHaveBeenCalledOnce());
  await new Promise((resolve) => setTimeout(resolve));
  flush();
  return {
    ...comments,
    bodies: () => {
      flush();
      return comments.comments.map(({ body }) => body);
    },
  };
};

const changeTab = (state: DocumentVisibilityState) => {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  document.dispatchEvent(new Event("visibilitychange"));
};

const goTo = (path: string) => {
  history.pushState(null, "", path);
  navigation.dispatchEvent(new Event("currententrychange"));
};

beforeEach(() => {
  history.replaceState(null, "", "/");
  vi.stubGlobal("navigation", new EventTarget());
  vi.resetAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  document.body.innerHTML = "<h1></h1>";
});

afterEach(() => {
  dispose();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});

it("reloads on coming back to the tab, not on leaving it", async () => {
  api.list.mockResolvedValue([comment("First")]);
  const { bodies } = await start();
  api.list.mockResolvedValue([comment("First"), comment("Second")]);

  changeTab("hidden");
  await new Promise((resolve) => setTimeout(resolve));
  expect(api.list).toHaveBeenCalledOnce();

  changeTab("visible");
  await vi.waitFor(() => expect(bodies()).toEqual(["First", "Second"]));

  dispose();
  changeTab("visible");
  await new Promise((resolve) => setTimeout(resolve));
  expect(api.list).toHaveBeenCalledTimes(2);
});

it("keeps the comments when a reload fails, and recovers", async () => {
  api.list.mockResolvedValue([comment("First")]);
  const { bodies } = await start();

  goOffline();
  changeTab("visible");
  await vi.waitFor(() => expect(console.warn).toHaveBeenCalledOnce());
  expect(bodies()).toEqual(["First"]);

  api.list.mockResolvedValue([comment("Second")]);
  changeTab("visible");
  await vi.waitFor(() => expect(bodies()).toEqual(["Second"]));
});

it("shows saved changes even when the reload after them fails", async () => {
  api.list.mockResolvedValue([]);
  const { add, edit, remove, bodies } = await start();
  const saved = comment("New");
  goOffline();

  api.add.mockResolvedValue(saved);
  await add(anchor, "New");
  expect(bodies()).toEqual(["New"]);

  api.update.mockResolvedValue({ ...saved, body: "Edited" });
  await edit(saved.id, "Edited");
  expect(bodies()).toEqual(["Edited"]);

  api.remove.mockResolvedValue(undefined);
  await remove(saved.id);
  expect(bodies()).toEqual([]);
});

it("shows changed replies even when the reload after them fails", async () => {
  const first = comment("First");
  const second = comment("Second");
  api.list.mockResolvedValue([first, second]);
  const { comments, replies } = await start();
  const shown = () => {
    flush();
    return comments.map((item) => item.replies.map(({ body }) => body));
  };
  const one = reply("One");
  goOffline();

  repliesMock.add.mockResolvedValueOnce(one);
  await replies.add(second.id, "One");
  repliesMock.add.mockResolvedValueOnce(reply("Two"));
  await replies.add(second.id, "Two");
  expect(shown()).toEqual([[], ["One", "Two"]]);

  repliesMock.update.mockResolvedValue({ ...one, body: "Edited" });
  await replies.edit(second.id, one.id, "Edited");
  expect(shown()).toEqual([[], ["Edited", "Two"]]);

  repliesMock.remove.mockResolvedValue(undefined);
  await replies.remove(second.id, one.id);
  expect(shown()).toEqual([[], ["Two"]]);
});

it("keeps a comment whose element is gone, until the element is back", async () => {
  document.body.innerHTML = "";
  api.list.mockResolvedValue([comment("First")]);
  const { bodies, comments, reload } = await start();
  await vi.waitFor(() => expect(bodies()).toEqual(["First"]));
  expect(comments[0]?.anchor).toBeUndefined();

  document.body.innerHTML = "<h1></h1>";
  reload();
  await vi.waitFor(() => expect(comments[0]?.anchor).toBeDefined());
});

it("still reports a save that fails", async () => {
  api.list.mockResolvedValue([]);
  const { add, bodies } = await start();
  api.add.mockRejectedValue(new Error("offline"));

  await expect(add(anchor, "New")).rejects.toThrow("offline");
  expect(bodies()).toEqual([]);
});

it("swaps the comments when the site moves to another page", async () => {
  api.list.mockResolvedValue([comment("Home")]);
  const { bodies } = await start();

  goTo("/?tab=2");
  expect(api.list).toHaveBeenCalledOnce();

  api.list.mockResolvedValue([comment("About", "/about")]);
  goTo("/about");
  expect(bodies()).toEqual([]);
  await vi.waitFor(() => expect(bodies()).toEqual(["About"]));
  expect(api.list).toHaveBeenLastCalledWith("/about");
});

it("drops an answer for a page that was left", async () => {
  api.list.mockResolvedValue([]);
  const { bodies } = await start();
  api.list.mockImplementationOnce(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
    return [comment("Home")];
  });
  changeTab("visible");
  await vi.waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));

  api.list.mockResolvedValue([comment("About", "/about")]);
  goTo("/about");

  const seen = new Set<string>();
  await vi.waitFor(
    () => {
      for (const body of bodies()) seen.add(body);
      expect(bodies()).toEqual(["About"]);
    },
    { interval: 1 },
  );
  expect([...seen]).toEqual(["About"]);
});
