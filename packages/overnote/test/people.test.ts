import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { makeWebHandler, type WebHandler } from "../src/server/handler";
import { makeResetToken } from "../src/server/make-reset-token";
import { createTemporaryDatabase } from "./temporary-database";

const HOST = "site.example";
const secret = "a-secret-only-the-tests-ever-use";
const password = "correct horse battery";

// These run in order and share a database, like the first hour of a new
// install: set up, invite, join, reset.
let database: Awaited<ReturnType<typeof createTemporaryDatabase>>;
let handler: WebHandler;
let admin: string;

const call = async (
  method: string,
  path: string,
  body?: unknown,
  cookie = "",
) => {
  const response = await handler(
    new Request(`https://${HOST}/api/overnote${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        host: HOST,
        origin: `https://${HOST}`,
        cookie,
      },
      body: body ? JSON.stringify(body) : null,
    }),
  );
  const text = await response.text();
  const setCookie = response.headers.get("set-cookie") ?? "";
  return {
    status: response.status,
    json: text ? JSON.parse(text) : null,
    setCookie,
    cookie: setCookie.split(";")[0] ?? "",
  };
};

const account = (name: string) => ({
  name,
  email: `${name}@example.com`,
  password,
});

const logIn = (name: string, attempt = password) =>
  call("POST", "/auth/sign-in/email", {
    email: `${name}@example.com`,
    password: attempt,
  });

const invite = async (role = "member") =>
  (await call("POST", "/invites", { name: "Jon", role }, admin)).json;

const resetJon = async () => {
  const [jon] = await database.query(
    "select id from overnote.users where email = 'jon@example.com'",
  );
  const body = { userId: jon.id };
  return (await call("POST", "/password-resets", body, admin)).json;
};

const addReviewer = async (name: string) =>
  (await call("POST", "/reviewers", { name }, admin)).json;

const openLink = (token: string) =>
  call("POST", "/reviewer-session", { token });

const whoAmI = (cookie: string) =>
  call("GET", "/reviewer-session", undefined, cookie);

const currentAuthor = async (cookie: string) =>
  (await call("GET", "/session", undefined, cookie)).json.author;

const editComment = (id: string, cookie: string) =>
  call("PATCH", `/comments/${id}`, { body: "Edited" }, cookie);

const removeComment = (id: string, cookie: string) =>
  call("DELETE", `/comments/${id}`, undefined, cookie);

const reviewerCookie = async (name: string) =>
  (await openLink((await addReviewer(name)).token)).cookie;

const join = async (name: string, role = "member") => {
  const { token } = await invite(role);
  await call("POST", "/invites/accept", { ...account(name), token });
  const { cookie } = await logIn(name);
  const { id }: { id: string } = await currentAuthor(cookie);
  return { cookie, id };
};

const removePerson = async (id: string, cookie = admin) =>
  (await call("DELETE", `/team/${id}`, undefined, cookie)).status;

const isLive = async (kind: string, token: string) =>
  (await call("POST", `/${kind}/preview`, { token })).status === 200;

const addComment = async (cookie: string, path = "/replies") => {
  const anchor = { selector: "h1", text: "Title", x: 0.5, y: 0.5 };
  const body = { path, body: "A note", anchor };
  return (await call("POST", "/comments", body, cookie)).json;
};

const addReply = (commentId: string, body: string, cookie: string) =>
  call("POST", "/replies", { commentId, body }, cookie);

const commentsOn = async (path: string) =>
  (await call("GET", `/comments?path=${path}`, undefined, admin)).json;

const WEEK = 7 * 24 * 60 * 60;

// As if they had logged in that many days ago.
const age = (id: string, days: number) =>
  database.query(
    `update overnote.sessions set expires_at = now() + interval '${7 - days} days' where user_id = '${id}'`,
  );

const secondsLeft = async (id: string) => {
  const [row] = await database.query(
    `select extract(epoch from expires_at - now())::int as left from overnote.sessions where user_id = '${id}'`,
  );
  return row?.left;
};

beforeAll(async () => {
  database = await createTemporaryDatabase();
  handler = makeWebHandler({ db: postgresAdapter(database), secret });
});

afterAll(() => database.drop());

describe("first admin", () => {
  it("prints the setup link on a live site, once, without opening setup", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    const first = await call("GET", "/setup");
    await call("GET", "/setup");
    const lines = log.mock.calls.flat().map(String);
    log.mockRestore();

    expect(first.json).toEqual({ open: false, development: false });
    expect(lines.filter((line) => line.includes("#overnote="))).toHaveLength(1);

    const token = lines.join("\n").match(/setup-([\w-]+)/)?.[1];
    const denied = await call("POST", "/setup", account("stranger"));
    const guessed = await call("POST", "/setup", {
      ...account("stranger"),
      token: "guess",
    });
    expect([denied.status, guessed.status]).toEqual([403, 403]);

    // Five people opening the link at the same moment.
    const race = await Promise.all(
      ["admin", "b", "c", "d", "e"].map((name) =>
        call("POST", "/setup", { ...account(name), token }),
      ),
    );
    const statuses = race.map(({ status }) => status);
    expect(statuses.filter((status) => status === 204)).toHaveLength(1);
    expect(statuses.filter((status) => status === 403)).toHaveLength(4);

    const [winner] = await database.query(
      "update overnote.users set name = 'Admin', email = 'admin@example.com' returning role",
    );
    expect(winner.role).toBe("admin");
    admin = (await logIn("admin")).cookie;
    expect(admin).not.toBe("");
  });

  it("needs no link in development, until there is an account", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const empty = await createTemporaryDatabase();
    const live = handler;
    handler = makeWebHandler({ db: postgresAdapter(empty), secret });
    // Setup reads NODE_ENV while the server starts, on the first request.
    const before = await call("GET", "/setup");
    vi.unstubAllEnvs();
    const created = await call("POST", "/setup", account("dev"));
    const after = await call("GET", "/setup");
    const again = await call("POST", "/setup", account("late"));
    handler = live;
    await empty.drop();

    expect(before.json).toEqual({ open: true, development: true });
    expect(created.status).toBe(204);
    expect(after.json).toEqual({ open: false, development: true });
    expect(again.status).toBe(403);
  });
});

describe("invites", () => {
  it("shows who invited you, then creates an account that can log in", async () => {
    const { token } = await invite();

    const preview = await call("POST", "/invites/preview", { token });
    expect(preview.json).toEqual({
      name: "Jon",
      role: "member",
      invitedBy: "Admin",
    });

    const joined = await call("POST", "/invites/accept", {
      ...account("jon"),
      email: "JON@example.com",
      token,
    });
    const session = await logIn("jon");

    expect(joined.status).toBe(204);
    expect(session.status).toBe(200);
    expect(session.json.user.role).toBe("member");
  });

  it("works for only one of several people", async () => {
    const { token } = await invite();

    const race = await Promise.all(
      ["r1", "r2", "r3", "r4", "r5"].map((name) =>
        call("POST", "/invites/accept", { ...account(name), token }),
      ),
    );

    const statuses = race.map(({ status }) => status);
    expect(statuses.filter((status) => status === 204)).toHaveLength(1);
    expect(statuses.filter((status) => status === 404)).toHaveLength(4);
  });

  it("can still be used after someone tries a taken email", async () => {
    const { token } = await invite();

    const taken = await call("POST", "/invites/accept", {
      ...account("jon"),
      token,
    });
    const preview = await call("POST", "/invites/preview", { token });

    expect(taken.status).toBe(409);
    expect(preview.status).toBe(200);
  });

  it("stops working once expired or removed", async () => {
    const expired = await invite();
    await database.query(
      "update overnote.invites set expires_at = now() - interval '1 minute' where id = $1",
      [expired.id],
    );
    const removed = await invite();
    const gone = await call("DELETE", `/invites/${removed.id}`, null, admin);
    expect(gone.status).toBe(204);

    const responses = await Promise.all(
      [expired, removed].flatMap(({ token }) => [
        call("POST", "/invites/preview", { token }),
        call("POST", "/invites/accept", { ...account("late"), token }),
      ]),
    );

    expect(responses.map(({ status }) => status)).toEqual([404, 404, 404, 404]);
  });

  it("never stores or lists the link itself", async () => {
    const { id, token } = await invite();

    const listed = await call("GET", "/invites", undefined, admin);
    const rows = await database.query("select * from overnote.invites");

    expect(listed.json.map((row: { id: string }) => row.id)).toContain(id);
    expect(JSON.stringify([listed.json, rows])).not.toContain(token);
  });
});

describe("admin only", () => {
  it.each([
    ["GET", "/invites", undefined],
    ["POST", "/invites", { name: "Eve", role: "admin" }],
    ["DELETE", `/invites/${crypto.randomUUID()}`, undefined],
    ["POST", "/password-resets", { userId: crypto.randomUUID() }],
    ["DELETE", `/team/${crypto.randomUUID()}`, undefined],
    ["GET", "/reviewers", undefined],
    ["POST", "/reviewers", { name: "Eve" }],
    ["PATCH", `/reviewers/${crypto.randomUUID()}`, { name: "Eve" }],
    ["POST", `/reviewers/${crypto.randomUUID()}/new-link`, undefined],
    ["POST", `/reviewers/${crypto.randomUUID()}/turn-off`, undefined],
  ])("%s %s", async (method, path, body) => {
    const member = (await logIn("jon")).cookie;

    expect((await call(method, path, body)).status).toBe(401);
    expect((await call(method, path, body, member)).status).toBe(403);
  });

  it("leaves refusals out of the site's logs", async () => {
    const member = (await logIn("jon")).cookie;
    const { token } = await invite();
    const id = crypto.randomUUID();
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    const refusals = [
      await call("GET", "/invites"),
      await call("GET", "/invites", undefined, member),
      await call("POST", "/setup", account("eve")),
      await call("POST", "/invites/preview", { token: "wrong" }),
      await call("POST", "/invites/accept", { ...account("jon"), token }),
      await call("DELETE", `/invites/${id}`, undefined, admin),
      await call("POST", "/password-resets", { userId: id }, admin),
      await call("DELETE", `/comments/${id}`, undefined, admin),
    ];
    const lines = log.mock.calls.flat().map(String);
    log.mockRestore();

    expect(refusals.map(({ status }) => status)).toEqual([
      401, 403, 403, 404, 409, 404, 404, 404,
    ]);
    expect(lines).toEqual([]);
  });

  it("refuses a removed admin whose cookie is still valid", async () => {
    await database.query(
      "update overnote.users set disabled_at = now() where role = 'admin'",
    );
    const refused = await call("GET", "/invites", undefined, admin);
    await database.query(
      "update overnote.users set disabled_at = null where role = 'admin'",
    );

    expect(refused.status).toBe(401);
  });
});

describe("comments", () => {
  type Person = "admin" | "member" | "reviewer" | "other reviewer";

  const people: Person[] = ["admin", "member", "reviewer", "other reviewer"];
  const pairs = people.flatMap((author) =>
    people.map((person) => ({ author, person })),
  );
  const path = "/rules";
  const input = {
    path,
    body: "A note",
    anchor: { selector: "h1", text: "Title", x: 0.5, y: 0.5 },
  };

  let cookies: Record<Person, string>;

  const write = (cookie: string) => call("POST", "/comments", input, cookie);

  const list = (cookie: string) =>
    call("GET", `/comments?path=${path}`, undefined, cookie);

  beforeAll(async () => {
    cookies = {
      admin,
      member: (await logIn("jon")).cookie,
      reviewer: await reviewerCookie("Rules Maya"),
      "other reviewer": await reviewerCookie("Rules Priya"),
    };
  });

  it("lists the team for an admin, without removed people", async () => {
    const removed =
      "update overnote.users set disabled_at = $1 where name = 'jon'";
    const names = async () =>
      (await call("GET", "/team", undefined, admin)).json.map(
        (user: { name: string }) => user.name,
      );
    const before = await names();

    await database.query(removed, [new Date()]);
    const after = await names();
    await database.query(removed, [null]);

    expect(before).toContain("jon");
    expect(after).not.toContain("jon");
    expect((await call("GET", "/team", undefined, cookies.member)).status).toBe(
      403,
    );
    expect((await call("GET", "/team")).status).toBe(401);
  });

  it("shows strangers nothing", async () => {
    const id = crypto.randomUUID();

    const responses = await Promise.all([
      list(""),
      write(""),
      editComment(id, ""),
      removeComment(id, ""),
      list("overnote.reviewer=wrong"),
    ]);

    expect(responses.map(({ status }) => status)).toEqual([
      401, 401, 401, 401, 401,
    ]);
  });

  it.each(pairs)(
    "$person on a comment by $author",
    async ({ author, person }) => {
      const isOwn = person === author;
      const { id } = (await write(cookies[author])).json;

      const listed = await list(cookies[person]);
      const writer = await currentAuthor(cookies[author]);
      const edited = await editComment(id, cookies[person]);
      const removed = await removeComment(id, cookies[person]);
      const [kept] = await database.query(
        "select body from overnote.comments where id = $1",
        [id],
      );

      const canRemove = isOwn || person === "admin";
      expect(listed.json.map((row: { id: string }) => row.id)).toContain(id);
      expect(
        listed.json.find((row: { id: string }) => row.id === id).author,
      ).toEqual({ id: writer.id, name: writer.name });
      expect(edited.status).toBe(isOwn ? 200 : 404);
      expect(removed.status).toBe(canRemove ? 204 : 404);
      expect(kept?.body).toBe(canRemove ? undefined : "A note");
    },
  );

  it("takes the author from the login, not from the request", async () => {
    const [{ id: adminId }] = await database.query(
      "select id from overnote.users where role = 'admin'",
    );

    const created = await call(
      "POST",
      "/comments",
      { ...input, userId: adminId, author: "Admin" },
      cookies.member,
    );
    const [row] = await database.query(
      "select u.email from overnote.comments c join overnote.users u on u.id = c.user_id where c.id = $1",
      [created.json.id],
    );

    expect(row.email).toBe("jon@example.com");
  });

  it("lists a renamed reviewer's new name, and no writer from before login", async () => {
    const page = "/writers";
    const maya = await addReviewer("Rules Before");
    const { cookie } = await openLink(maya.token);
    await call("POST", "/comments", { ...input, path: page }, cookie);
    await database.query(
      "insert into overnote.comments (path, body, anchor) values ($1, 'Old', $2)",
      [page, JSON.stringify(input.anchor)],
    );
    await call(
      "PATCH",
      `/reviewers/${maya.id}`,
      { name: "Rules After" },
      admin,
    );

    const { json } = await call(
      "GET",
      `/comments?path=${page}`,
      undefined,
      cookies.member,
    );

    expect(json.map((row: { author: unknown }) => row.author)).toEqual([
      { id: maya.id, name: "Rules After" },
      null,
    ]);
  });

  it("says who is logged in, without an error for strangers", async () => {
    const stranger = await call("GET", "/session");

    expect([stranger.status, stranger.json]).toEqual([200, { author: null }]);
    expect(await currentAuthor("overnote.reviewer=wrong")).toBeNull();
    expect(await currentAuthor(cookies.admin)).toEqual({
      _tag: "User",
      id: expect.any(String),
      name: "Admin",
      role: "admin",
    });
    expect(await currentAuthor(cookies.reviewer)).toEqual({
      _tag: "Reviewer",
      id: expect.any(String),
      name: "Rules Maya",
    });
  });

  it("uses the team login when the browser also has a reviewer link", async () => {
    const both = `${cookies.member}; ${cookies.reviewer}`;

    const { id } = (await write(both)).json;

    expect((await editComment(id, cookies.reviewer)).status).toBe(404);
    expect((await editComment(id, cookies.member)).status).toBe(200);
  });

  it("lets only an admin delete a comment from before login", async () => {
    const [{ id }] = await database.query(
      "insert into overnote.comments (path, body, anchor) values ($1, 'Old', '{}') returning id",
      ["/before-login"],
    );

    expect((await editComment(id, cookies.admin)).status).toBe(404);
    expect((await removeComment(id, cookies.member)).status).toBe(404);
    expect((await removeComment(id, cookies.reviewer)).status).toBe(404);
    expect((await removeComment(id, cookies.admin)).status).toBe(204);
  });

  it("shuts out removed members and turned-off reviewers at once", async () => {
    const maya = await addReviewer("Rules Off");
    const { cookie } = await openLink(maya.token);
    expect((await list(cookie)).status).toBe(200);

    await call("POST", `/reviewers/${maya.id}/turn-off`, undefined, admin);
    await database.query(
      "update overnote.users set disabled_at = now() where email = 'jon@example.com'",
    );
    const [reviewer, member] = await Promise.all([
      write(cookie),
      write(cookies.member),
    ]);
    await database.query(
      "update overnote.users set disabled_at = null where email = 'jon@example.com'",
    );

    expect([reviewer.status, member.status]).toEqual([401, 401]);
  });
});

describe("replies and resolving", () => {
  let member: string;
  let reviewer: string;

  beforeAll(async () => {
    member = (await join("rosa")).cookie;
    reviewer = await reviewerCookie("Tao");
  });

  it("lists replies under their own comment, oldest first", async () => {
    const path = "/replies-listed";
    const first = await addComment(member, path);
    await addComment(member, path);
    expect(first.replies).toEqual([]);

    await addReply(first.id, "One", reviewer);
    const second = await addReply(first.id, "Two", member);
    const comments = await commentsOn(path);

    expect(
      comments[0].replies.map((item: any) => [item.body, item.author.name]),
    ).toEqual([
      ["One", "Tao"],
      ["Two", "rosa"],
    ]);
    expect(comments[0].replies[1]).toEqual(second.json);
    expect(comments[1].replies).toEqual([]);
  });

  it("lets only the writer edit a reply, and an admin delete it", async () => {
    const { id } = await addComment(admin);
    const path = `/replies/${(await addReply(id, "Mine", reviewer)).json.id}`;
    const edit = (cookie: string) =>
      call("PATCH", path, { body: "Edited" }, cookie);

    expect((await edit(member)).status).toBe(404);
    expect((await edit(admin)).status).toBe(404);
    const edited = await edit(reviewer);
    expect(edited.json.body).toBe("Edited");
    expect(edited.json.editedAt).not.toBeNull();

    const remove = async (cookie: string) =>
      (await call("DELETE", path, undefined, cookie)).status;
    expect(await remove(member)).toBe(404);
    expect(await remove(admin)).toBe(204);
    expect(await remove(admin)).toBe(404);
  });

  it("refuses strangers, empty replies and comments that are gone", async () => {
    const { id } = await addComment(member);

    expect((await addReply(id, "Hi", "")).status).toBe(401);
    expect((await addReply(id, "", member)).status).toBe(400);
    expect((await addReply(crypto.randomUUID(), "Hi", member)).status).toBe(
      404,
    );
  });

  it("deletes the replies along with their comment", async () => {
    const { id } = await addComment(reviewer);
    await addReply(id, "Someone else's", member);

    expect((await removeComment(id, reviewer)).status).toBe(204);
    expect(
      await database.query(
        "select id from overnote.replies where comment_id = $1",
        [id],
      ),
    ).toEqual([]);
  });

  it("lets the team resolve and reopen anyone's comment", async () => {
    const { id } = await addComment(reviewer);
    await addReply(id, "Done", member);
    const set = (action: string, cookie: string) =>
      call("POST", `/comments/${id}/${action}`, undefined, cookie);

    expect((await set("resolve", "")).status).toBe(401);

    const resolved = await set("resolve", member);
    expect(resolved.json.resolvedAt).not.toBeNull();
    expect(resolved.json.editedAt).toBeNull();
    expect(resolved.json.author.name).toBe("Tao");
    expect(resolved.json.replies).toHaveLength(1);

    expect((await set("reopen", admin)).json.resolvedAt).toBeNull();
  });

  it("lets a reviewer resolve and reopen only their own comment", async () => {
    const own = await addComment(reviewer);
    const other = await addComment(member);
    const set = (id: string, action: string) =>
      call("POST", `/comments/${id}/${action}`, undefined, reviewer);

    expect((await set(own.id, "resolve")).json.resolvedAt).not.toBeNull();
    expect((await set(own.id, "reopen")).json.resolvedAt).toBeNull();

    expect((await set(other.id, "resolve")).status).toBe(404);
    await call("POST", `/comments/${other.id}/resolve`, undefined, member);
    expect((await set(other.id, "reopen")).status).toBe(404);
  });

  it("keeps the replies and the resolved mark when a comment is edited", async () => {
    const { id } = await addComment(member);
    await addReply(id, "Noted", admin);
    await call("POST", `/comments/${id}/resolve`, undefined, member);

    const { json } = await editComment(id, member);

    expect(json.body).toBe("Edited");
    expect(json.replies).toHaveLength(1);
    expect(json.resolvedAt).not.toBeNull();
  });

  it("answers 404 when resolving a comment that is gone", async () => {
    const path = `/comments/${crypto.randomUUID()}/resolve`;
    expect((await call("POST", path, undefined, admin)).status).toBe(404);
  });
});

describe("staying logged in", () => {
  it("starts the week again for someone who comes back", async () => {
    const { cookie, id } = await join("nia");
    const fresh = await call("GET", "/session", undefined, cookie);
    expect(fresh.setCookie).toBe("");

    await age(id, 6);
    const back = await call("GET", "/session", undefined, cookie);

    expect(back.json.author.id).toBe(id);
    expect(back.cookie).toBe(cookie);
    expect(back.setCookie).toContain(`Max-Age=${WEEK}`);
    expect(back.setCookie).toContain("HttpOnly");
    expect(await secondsLeft(id)).toBeGreaterThan(WEEK - 60);
  });

  it("logs out someone who stays away for a week", async () => {
    const { cookie, id } = await join("omar");
    await age(id, 8);

    const back = await call("GET", "/session", undefined, cookie);

    expect(back.json.author).toBeNull();
    // Clearing it could erase a login made in another tab just now.
    expect(back.setCookie).toBe("");
  });

  it("treats a login that ends in the same moment as logged out", async () => {
    const { cookie, id } = await join("pia");
    await age(id, 6);
    // The login is found, then is gone by the time it's extended.
    await database.query(
      "create function overnote.skip() returns trigger language plpgsql as 'begin return null; end'",
    );
    await database.query(
      "create trigger skip before update on overnote.sessions for each row execute function overnote.skip()",
    );

    const response = await call("GET", "/session", undefined, cookie);
    await database.query("drop function overnote.skip() cascade");

    expect(response.status).toBe(200);
    expect(response.json.author).toBeNull();
  });
});

describe("password resets", () => {
  it("gives the site's owner a link without anyone logged in", async () => {
    const { id } = await join("quinn", "admin");

    const token = await makeResetToken(database, " Quinn@Example.com ");
    const preview = await call("POST", "/password-resets/preview", { token });
    expect(preview.json).toEqual({ email: "quinn@example.com" });

    await removePerson(id);
    expect(await makeResetToken(database, "quinn@example.com")).toBeNull();
    expect(await makeResetToken(database, "nobody@example.com")).toBeNull();
  });

  it("changes the password once and logs out everywhere", async () => {
    const old = (await logIn("jon")).cookie;
    const { token } = await resetJon();
    const changed = "a brand new password";

    const preview = await call("POST", "/password-resets/preview", { token });
    const used = await call("POST", "/password-resets/use", {
      token,
      password: changed,
    });
    const again = await call("POST", "/password-resets/use", {
      token,
      password: "someone else's password",
    });

    expect(preview.json).toEqual({ email: "jon@example.com" });
    expect([used.status, again.status]).toEqual([204, 404]);
    expect(
      (await call("GET", "/auth/get-session", undefined, old)).json,
    ).toBeNull();
    expect((await logIn("jon")).status).toBe(401);
    expect((await logIn("jon", changed)).status).toBe(200);
  });

  it("ends the earlier link when a new one is made", async () => {
    const first = await resetJon();
    const second = await resetJon();

    const statuses = await Promise.all(
      [first, second].map(({ token }) =>
        call("POST", "/password-resets/preview", { token }),
      ),
    );

    expect(statuses.map(({ status }) => status)).toEqual([404, 200]);
  });

  it("answers 404 for someone who doesn't exist", async () => {
    const body = { userId: crypto.randomUUID() };

    const response = await call("POST", "/password-resets", body, admin);

    expect(response.status).toBe(404);
  });
});

describe("removing people", () => {
  it("ends every way in, and keeps what they wrote", async () => {
    const page = "/removed";
    const lee = await join("lee", "admin");
    const anchor = { selector: "h1", text: "", x: 0.5, y: 0.5 };
    const note = { path: page, body: "By Lee", anchor };
    await call("POST", "/comments", note, lee.cookie);
    const reset = (
      await call("POST", "/password-resets", { userId: lee.id }, admin)
    ).json;
    const sent = (
      await call("POST", "/invites", { name: "Lee", role: "admin" }, lee.cookie)
    ).json;
    const other = await invite();
    expect(await isLive("password-resets", reset.token)).toBe(true);
    expect(await isLive("invites", sent.token)).toBe(true);

    expect(await removePerson(lee.id)).toBe(204);

    const team = (await call("GET", "/team", undefined, admin)).json;
    const comments = (
      await call("GET", `/comments?path=${page}`, undefined, admin)
    ).json;
    expect(await currentAuthor(lee.cookie)).toBeNull();
    expect((await logIn("lee")).status).toBe(401);
    expect(await isLive("password-resets", reset.token)).toBe(false);
    expect(await isLive("invites", sent.token)).toBe(false);
    expect(await isLive("invites", other.token)).toBe(true);
    expect(team.map((user: { id: string }) => user.id)).not.toContain(lee.id);
    expect(comments[0].author).toEqual({ id: lee.id, name: "lee" });
  });

  it("lets them be invited again, as someone new", async () => {
    const before = await join("sam");
    await removePerson(before.id);

    const after = await join("sam");

    expect(after.id).not.toBe(before.id);
    expect(await currentAuthor(before.cookie)).toBeNull();
  });

  it("refuses yourself, and answers 404 for someone who's gone", async () => {
    const { id } = await currentAuthor(admin);
    const kim = await join("kim");

    expect(await removePerson(id)).toBe(403);
    expect(await removePerson(kim.id)).toBe(204);
    expect(await removePerson(kim.id)).toBe(404);
    expect(await removePerson(crypto.randomUUID())).toBe(404);
  });

  it("keeps one of two admins who remove each other at once", async () => {
    const one = await join("one", "admin");
    const two = await join("two", "admin");

    const statuses = await Promise.all([
      removePerson(one.id, two.cookie),
      removePerson(two.id, one.cookie),
    ]);
    const left = await Promise.all(
      [one, two].map(({ cookie }) => currentAuthor(cookie)),
    );

    expect(statuses.filter((status) => status === 204)).toHaveLength(1);
    expect(left.filter(Boolean)).toHaveLength(1);
  });
});

describe("reviewers", () => {
  it("opens a personal link, then remembers the browser", async () => {
    const { id, token, lastSeenAt } = await addReviewer("Maya Rao");
    expect(lastSeenAt).toBeNull();

    const opened = await openLink(token);
    const back = await whoAmI(opened.cookie);
    const listed = await call("GET", "/reviewers", undefined, admin);

    expect(opened.json).toEqual({ id, name: "Maya Rao" });
    expect(back.json).toEqual({ id, name: "Maya Rao" });
    expect(listed.json).toContainEqual({
      id,
      name: "Maya Rao",
      token,
      lastSeenAt: expect.any(String),
    });
  });

  it("counts loading a page as a visit, not only opening the link", async () => {
    const { id, token } = await addReviewer("Returning");
    const { cookie } = await openLink(token);
    await database.query(
      "update overnote.reviewers set last_seen_at = null where id = $1",
      [id],
    );

    await currentAuthor(cookie);

    const [row] = await database.query(
      "select last_seen_at from overnote.reviewers where id = $1",
      [id],
    );
    expect(row.last_seen_at).not.toBeNull();
  });

  it("keeps the cookie away from page scripts, and clears it", async () => {
    const { token } = await addReviewer("Cookie");

    const opened = await openLink(token);
    const ended = await call("DELETE", "/reviewer-session");

    expect(opened.setCookie).toContain("HttpOnly");
    expect(opened.setCookie).toContain("SameSite=Lax");
    expect(opened.setCookie).toContain("Path=/api/overnote");
    expect(ended.status).toBe(204);
    expect(ended.setCookie).toMatch(
      /^overnote\.reviewer=;.*(Max-Age=0|Expires=Thu, 01 Jan 1970)/,
    );
  });

  it("keeps the same link after a rename", async () => {
    const { id, token } = await addReviewer("Pria");

    const renamed = await call(
      "PATCH",
      `/reviewers/${id}`,
      { name: "Priya Shah" },
      admin,
    );

    expect(renamed.json).toMatchObject({ name: "Priya Shah", token });
    expect((await openLink(token)).json.name).toBe("Priya Shah");
  });

  it("ends the old link and its browsers when a new one is made", async () => {
    const { id, token } = await addReviewer("Renewed");
    const { cookie } = await openLink(token);

    const renewed = await call(
      "POST",
      `/reviewers/${id}/new-link`,
      undefined,
      admin,
    );

    expect((await openLink(token)).status).toBe(404);
    expect((await whoAmI(cookie)).status).toBe(401);
    expect((await openLink(renewed.json.token)).status).toBe(200);
  });

  it("stops everything once turned off, until there is a new link", async () => {
    const { id, token } = await addReviewer("Off");
    const { cookie } = await openLink(token);

    const off = await call(
      "POST",
      `/reviewers/${id}/turn-off`,
      undefined,
      admin,
    );
    expect(off.json.token).toBeNull();
    expect((await openLink(token)).status).toBe(404);
    expect((await whoAmI(cookie)).status).toBe(401);

    const on = await call(
      "POST",
      `/reviewers/${id}/new-link`,
      undefined,
      admin,
    );
    expect((await openLink(token)).status).toBe(404);
    expect((await openLink(on.json.token)).status).toBe(200);
  });

  it("refuses made-up links", async () => {
    const maya = await addReviewer("Maya");
    const priya = await addReviewer("Priya");
    const [, signature] = maya.token.split(".");

    const statuses = await Promise.all(
      [
        "wrong",
        maya.id,
        `${maya.id}.`,
        `${priya.id}.${signature}`,
        `${maya.token}x`,
        `${crypto.randomUUID()}.${signature}`,
      ].map(async (token) => (await openLink(token)).status),
    );

    expect(statuses).toEqual([404, 404, 404, 404, 404, 404]);
    expect((await whoAmI("")).status).toBe(401);
    expect((await whoAmI("overnote.reviewer=wrong")).status).toBe(401);
  });

  it("never stores the link", async () => {
    const { token } = await addReviewer("Stored");

    const rows = await database.query("select * from overnote.reviewers");

    expect(JSON.stringify(rows)).not.toContain(token.split(".")[1]);
  });

  it("gives a reviewer no admin access, and 404 for an unknown one", async () => {
    const { token } = await addReviewer("Curious");
    const { cookie } = await openLink(token);
    const id = crypto.randomUUID();

    const asReviewer = await call("GET", "/reviewers", undefined, cookie);
    const unknown = await call(
      "PATCH",
      `/reviewers/${id}`,
      { name: "Nobody" },
      admin,
    );

    expect(asReviewer.status).toBe(401);
    expect(unknown.status).toBe(404);
  });
});
