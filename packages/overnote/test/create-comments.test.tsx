import { DateTime, Schema } from "effect";
import { createRoot, flush } from "solid-js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CommentId, type Comment } from "../src/domain/comment";
import { commentsApi } from "../src/widget/lib/api/comments-api";
import { createComments } from "../src/widget/lib/create-comments";

vi.mock("../src/widget/lib/api/comments-api", () => ({
  commentsApi: {
    list: vi.fn(),
    add: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const api = vi.mocked(commentsApi);
const anchor = { selector: "h1", text: "", x: 0.5, y: 0.5 };

const comment = (body: string): Comment => ({
  id: Schema.decodeUnknownSync(CommentId)(crypto.randomUUID()),
  path: "/",
  body,
  anchor,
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

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  document.body.innerHTML = "<h1></h1>";
});

afterEach(() => {
  dispose();
  vi.restoreAllMocks();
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
  await vi.waitFor(() => expect(console.error).toHaveBeenCalledOnce());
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

it("still reports a save that fails", async () => {
  api.list.mockResolvedValue([]);
  const { add, bodies } = await start();
  api.add.mockRejectedValue(new Error("offline"));

  await expect(add(anchor, "New")).rejects.toThrow("offline");
  expect(bodies()).toEqual([]);
});
