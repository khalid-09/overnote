import { assert, layer } from "@effect/vitest";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { Effect } from "effect";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Database } from "../src/server/db/database";
import { accounts, sessions, users } from "../src/server/db/schema";
import { makeWebHandler } from "../src/server/handler";

const db = postgresAdapter({ url: process.env["DATABASE_URL"] ?? "" });
const secret = "a-secret-only-the-tests-ever-use";
const handler = makeWebHandler({ db, secret });

const HOST = "site.example";
const password = "correct horse battery";

const send = (
  method: string,
  path: string,
  { body, ...headers }: Record<string, string> = {},
) =>
  Effect.promise(() =>
    handler(
      new Request(`https://${HOST}/api/overnote/auth${path}`, {
        method,
        headers: {
          "content-type": "application/json",
          host: HOST,
          origin: `https://${HOST}`,
          ...headers,
        },
        body: body ?? null,
      }),
    ),
  );

const signIn = (
  email: string,
  attempt = password,
  headers: Record<string, string> = {},
) =>
  send("POST", "/sign-in/email", {
    body: JSON.stringify({ email, password: attempt }),
    ...headers,
  });

const cookieOf = (response: Response) =>
  response.headers.get("set-cookie")?.split(";")[0] ?? "";

const whoAmI = (cookie: string) =>
  send("GET", "/get-session", { cookie }).pipe(
    Effect.flatMap((response) => Effect.promise(() => response.json())),
  );

// Deleting the user also deletes their account and sessions.
const createUser = Effect.gen(function* () {
  const client = yield* (yield* Database).client;
  const id = crypto.randomUUID();
  const email = `${id}@example.com`;
  const hash = yield* Effect.promise(() => hashPassword(password));

  yield* Effect.acquireRelease(
    client.insert(users).values({ id, name: "Jon", email }),
    () => client.delete(users).where(eq(users.id, id)).pipe(Effect.orDie),
  );
  yield* client.insert(accounts).values({
    userId: id,
    accountId: id,
    providerId: "credential",
    password: hash,
  });
  return { id, email };
});

layer(Database.layer(db))("Login", (it) => {
  it.effect("logs in, remembers the person and logs out", () =>
    Effect.gen(function* () {
      const { id, email } = yield* createUser;

      const response = yield* signIn(email);
      const cookie = cookieOf(response);
      assert.strictEqual(response.status, 200);
      assert.include(response.headers.get("set-cookie"), "HttpOnly");

      const session = yield* whoAmI(cookie);
      assert.strictEqual(session.user.id, id);
      assert.strictEqual(session.user.role, "member");

      const signedOut = yield* send("POST", "/sign-out", {
        cookie,
        body: "{}",
      });
      assert.strictEqual(signedOut.status, 200);
      assert.isNull(yield* whoAmI(cookie));
    }),
  );

  it.effect("refuses a wrong password and an unknown email alike", () =>
    Effect.gen(function* () {
      const { email } = yield* createUser;

      const wrong = yield* signIn(email, "not the right password");
      const unknown = yield* signIn(`${crypto.randomUUID()}@example.com`);

      assert.strictEqual(wrong.status, 401);
      assert.strictEqual(unknown.status, 401);
      assert.deepStrictEqual(
        yield* Effect.promise(() => wrong.json()),
        yield* Effect.promise(() => unknown.json()),
      );
    }),
  );

  it.effect("refuses someone who was removed", () =>
    Effect.gen(function* () {
      const client = yield* (yield* Database).client;
      const { id, email } = yield* createUser;
      yield* client
        .update(users)
        .set({ disabledAt: new Date() })
        .where(eq(users.id, id));

      const response = yield* signIn(email);

      assert.strictEqual(response.status, 401);
      assert.isNull(response.headers.get("set-cookie"));
      assert.isEmpty(
        yield* client.select().from(sessions).where(eq(sessions.userId, id)),
      );
    }),
  );

  it.effect("refuses a cookie that was changed", () =>
    Effect.gen(function* () {
      const { email } = yield* createUser;
      const cookie = cookieOf(yield* signIn(email));

      assert.isNull(yield* whoAmI(`${cookie.slice(0, -8)}AAAAAAAA`));
    }),
  );

  it.effect("refuses a login sent from another website", () =>
    Effect.gen(function* () {
      const { email } = yield* createUser;
      const cookie = cookieOf(yield* signIn(email));
      const origin = "https://evil.example";

      const response = yield* signIn(email, password, { cookie, origin });

      assert.strictEqual(response.status, 403);
    }),
  );

  it.effect("keeps Better Auth's other routes closed", () =>
    Effect.gen(function* () {
      const routes = ["/sign-up/email", "/change-email", "/update-user"];

      for (const path of routes) {
        const response = yield* send("POST", path, { body: "{}" });
        assert.strictEqual(response.status, 404, path);
      }
    }),
  );

  it.effect("stops with a clear message when the secret is too short", () =>
    Effect.gen(function* () {
      const unsafe = makeWebHandler({ db, secret: "short" });
      const url = `https://${HOST}/api/overnote/health`;

      const error = yield* Effect.tryPromise(() =>
        unsafe(new Request(url)),
      ).pipe(Effect.flip);

      assert.include(String(error.cause), "Set OVERNOTE_SECRET");
    }),
  );
});
