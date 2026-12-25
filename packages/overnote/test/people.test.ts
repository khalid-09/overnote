import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { makeWebHandler, type WebHandler } from "../src/server/handler";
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
  return {
    status: response.status,
    json: text ? JSON.parse(text) : null,
    cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "",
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

    expect(first.json).toEqual({ open: false });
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

    expect(before.json).toEqual({ open: true });
    expect(created.status).toBe(204);
    expect(after.json).toEqual({ open: false });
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
      "update overnote.invites set expires_at = now() where id = $1",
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
      await call("DELETE", `/comments/${id}`),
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

describe("password resets", () => {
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
