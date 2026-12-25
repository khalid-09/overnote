import { eq } from "drizzle-orm";
import { Effect, Layer, ManagedRuntime } from "effect";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Database } from "../src/server/db/database";
import { reviewers } from "../src/server/db/schema";
import { makeWebHandler } from "../src/server/handler";
import { LinkTokens } from "../src/server/services/link-tokens";
import { Reviewers } from "../src/server/services/reviewers";

// These go through the real web handler, so they see the status codes a
// browser would, which the typed test client in comments.test.ts can't.
const secret = "a-secret-only-the-tests-ever-use";

const db = postgresAdapter({ url: process.env["DATABASE_URL"] ?? "" });

const handler = makeWebHandler({ db, secret });

const runtime = ManagedRuntime.make(
  Reviewers.layer.pipe(
    Layer.provideMerge(
      Layer.merge(Database.layer(db), LinkTokens.layer(secret)),
    ),
  ),
);

let reviewer: Awaited<ReturnType<typeof createReviewer>>;

const createReviewer = () =>
  runtime.runPromise(
    Reviewers.use((service) => service.create({ name: "Maya" })),
  );

beforeAll(async () => {
  reviewer = await createReviewer();
});

afterAll(async () => {
  await runtime.runPromise(
    Effect.gen(function* () {
      const client = yield* (yield* Database).client;
      yield* client.delete(reviewers).where(eq(reviewers.id, reviewer.id));
    }),
  );
  await runtime.dispose();
});

const unreachable = makeWebHandler({
  db: postgresAdapter({ url: "postgresql://user:pass@127.0.0.1:1/none" }),
  secret,
});

const anchor = { selector: "h1", text: "Title", x: 0.5, y: 0.5 };
const validComment = { path: "/page", body: "A note", anchor };

const send = (method: string, path: string, body: string | null = null) =>
  new Request(`http://localhost/api/overnote${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      cookie: `overnote.reviewer=${reviewer.token}`,
    },
    body,
  });

const post = (value: unknown) =>
  send("POST", "/comments", JSON.stringify(value));

describe("the HTTP API", () => {
  describe("rejects a bad request with 400", () => {
    it.each([
      ["a missing path query", () => send("GET", "/comments")],
      ["an id that isn't a UUID", () => send("DELETE", "/comments/nope")],
      ["malformed JSON", () => send("POST", "/comments", "{oops")],
      ["a path of the wrong type", () => post({ ...validComment, path: 1 })],
      ["a blank body", () => post({ ...validComment, body: "   " })],
      [
        "a body over 5000 characters",
        () => post({ ...validComment, body: "a".repeat(5001) }),
      ],
      [
        "a path over 2048 characters",
        () => post({ ...validComment, path: "/".repeat(2049) }),
      ],
      [
        "an anchor offset that isn't a number",
        () => post({ ...validComment, anchor: { ...anchor, x: "9" } }),
      ],
    ])("%s", async (_name, request) => {
      const response = await handler(request());

      expect(response.status).toBe(400);
    });
  });

  it("answers 404 for a route that doesn't exist", async () => {
    const response = await handler(send("GET", "/nothing"));

    expect(response.status).toBe(404);
  });

  it("answers 500 when the database can't be reached", async () => {
    const list = await unreachable(send("GET", "/comments?path=/page"));
    const create = await unreachable(post(validComment));

    expect(list.status).toBe(500);
    expect(create.status).toBe(500);
  });
});
